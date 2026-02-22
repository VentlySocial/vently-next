import { NextRequest, NextResponse } from 'next/server';
import { MobilePlanResponseDTO } from '@/dal/dto/mobile-api/responses/plan.response';
import { planService } from '@/dal/services/mobile/plan-service';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { groupService } from '@/dal/services/mobile/group-service';
import { MobileErrors } from '@/lib/mobile-errors';
import { MobileGroupDTO } from '@/dal/dto/mobile-group.dto';
import { NewPlanRequestDTO } from '@/dal/dto/mobile-api/requests/new-plan.request';
import { MobileGroupType, MobilePlanStatus } from '@/dal/dto/mobile-common.dto';
import { getPlanResponse } from '@/dal/dto/mobile-api/responses/plan.response';
import { createChannel } from '@/infrastructure/streamchat/chatService';
import { MobilePlanDTO } from '@/dal/dto/mobile-plan.dto';
import { userService } from '@/dal/services/user-service';
import { sendToUsers } from '@/infrastructure/firebase/notifications-service';
import { selectEmoji } from '@/infrastructure/openai/emoji-gen';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    const action = 'mobile-plans-list';
    try {
        let groups: MobileGroupDTO[] = [];

        const session = await getSessionFromMobileApiRequest(request);
        if (session) {
            groups = await groupService.getGroupsForUser(session.userId);
        }

        const searchParams = request.nextUrl.searchParams;

        const latitude = parseFloat(searchParams.get('latitude') || '0');
        const longitude = parseFloat(searchParams.get('longitude') || '0');
        const limit = 1000;
        const offset = parseInt(searchParams.get('offset') || '0');
        const radius = parseInt(searchParams.get('radius') || '5000');

        // Validate required parameters
        if (!latitude || !longitude) {
            logger.api.warn('Plans list: missing lat/lng', { action });
            return NextResponse.json(
                { error: 'Latitude and longitude are required' },
                { status: 400 }
            );
        }

        // Validate parameter ranges
        if (isNaN(latitude) || isNaN(longitude)) {
            logger.api.warn('Plans list: invalid lat/lng format', { action });
            return NextResponse.json(
                { error: 'Invalid latitude or longitude format' },
                { status: 400 }
            );
        }

        if (radius > 50000) {
            logger.api.warn('Plans list: radius too large', { action });
            return NextResponse.json(
                { error: 'Radius cannot exceed 50000 meters' },
                { status: 400 }
            );
        }

        const plans = (await planService.getActivePlans()).filter(plan => {
            return plan.is_public || plan._groups.some(group => groups.some(g => g.id === group));
        });

        const plansToReturn = await Promise.all(plans.slice(offset, offset + limit).map(async (plan): Promise<MobilePlanResponseDTO> => {
            return await getPlanResponse(plan);
        }));

        const totalCount = plans.length;
        const hasMore = totalCount > offset + limit;

        logger.api.info('Plans listed', { action }, { userId: session?.userId, count: plansToReturn.length, total: totalCount });
        return NextResponse.json({
            plans: plansToReturn,
            total: totalCount || 0,
            has_more: hasMore
        });
    } catch (error) {
        logger.api.error('Error listing plans', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}



export async function POST(request: NextRequest) {
    const action = 'mobile-plans-create';
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Create plan: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const groups = await groupService.getGroupsForUser(session.userId);

        const requestData = await request.json();
        const newPlanRequest = {
            ...requestData,
            start_date: new Date(new Date(requestData.start_date).toISOString())
        } as NewPlanRequestDTO;

        if (newPlanRequest.groups.some(group => !groups.some(g => g.id === group))) {
            logger.api.warn('Create plan: user not member of all groups', { action }, { userId: session.userId });
            return MobileErrors.badRequest('User is not a member of all the groups');
        }

        if (!newPlanRequest.groups.every(group => {
            const groupDto = groups.find(g => g.id === group);
            if (groupDto?.allow_members_to_create_plans || groupDto?.creator_id == session.userId || groupDto?.group_type == MobileGroupType.LOCATION_BASED)
                return true;
            return false;
        })) {
            logger.api.warn('Create plan: not allowed to create in all groups', { action }, { userId: session.userId });
            return MobileErrors.badRequest('User is not allowed to create plans in all the groups');
        }

        // Validate required fields
        if (!newPlanRequest.activity_description || !newPlanRequest.start_date || !newPlanRequest.approval_type || !newPlanRequest.location || (!newPlanRequest.groups || newPlanRequest.groups.length === 0) && !newPlanRequest.is_public) {
            logger.api.warn('Create plan: missing required fields', { action }, { userId: session.userId });
            return MobileErrors.badRequest('Missing required fields: activity_description, start_date, approval_type, location, groups');
        }

        const emoji = await selectEmoji(newPlanRequest.activity_description);

        // Create the plan
        const planData: MobilePlanDTO = {
            creator_id: session.userId,
            activity_description: newPlanRequest.activity_description,
            start_date: newPlanRequest.start_date,
            location: newPlanRequest.location,
            _groups: newPlanRequest.groups,
            approval_type: newPlanRequest.approval_type,
            status: MobilePlanStatus.ACTIVE,
            is_public: newPlanRequest.is_public,
            _participants: [session.userId],
            emoji: emoji,
            description: newPlanRequest.description ?? ''
        };

        if (planData.location.name && planData.location.name.length > 50) {
            planData.location.name = planData.location.name.substring(0, 50);
        }

        const createdPlan = await planService.create(planData);

        await createChannel(createdPlan.id!, session.userId, planData.activity_description, planData.start_date, emoji);


        const userIds = new Set<string>();

        for (const groupId of newPlanRequest.groups) {
            const groupDto = groups.find(g => g.id === groupId);
            if (groupDto && groupDto._members) {
                for (const member of groupDto._members) {
                    if (member) {
                        if (member.user_id !== session.userId) {
                            userIds.add(member.user_id);
                        }
                    }
                }
            }
        }

        if (planData.is_public) {
            const people = await userService.getPublicActivePeople();
            for (const person of people) {
                    if (person.id! !== session.userId) {
                        userIds.add(person.id!);
                    }
            };
        }

        if (userIds.size > 0) {

            const currentUser = await userService.getUserById(session.userId);

            await sendToUsers({
                userIds: Array.from(userIds),
                apns: {
                    payload: {
                      aps: {
                        'category': 'INVITE_CATEGORY'
                      }
                    }
                  },
                  data: {
                    planId: createdPlan.id
                  },
                notification: {
                    title: `${currentUser?.first_name} has created a new plan`,
                    body: `Would you like to ${planData.activity_description}?`
                },
            });
        }

        logger.api.info('Plan created', { action }, { userId: session.userId, planId: createdPlan.id, notifyCount: userIds.size });
        return NextResponse.json(await getPlanResponse(createdPlan), { status: 201 });
    } catch (error) {
        logger.api.error('Error creating plan', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}