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

export async function GET(request: NextRequest) {
    try {

        let groups: MobileGroupDTO[] = [];

        const session = await getSessionFromMobileApiRequest(request);
        if (session) {
            groups = await groupService.getGroupsForUser(session.userId);
        }

        const searchParams = request.nextUrl.searchParams;

        const latitude = parseFloat(searchParams.get('latitude') || '0');
        const longitude = parseFloat(searchParams.get('longitude') || '0');
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = parseInt(searchParams.get('offset') || '0');
        const radius = parseInt(searchParams.get('radius') || '5000');

        // Validate required parameters
        if (!latitude || !longitude) {
            return NextResponse.json(
                { error: 'Latitude and longitude are required' },
                { status: 400 }
            );
        }

        // Validate parameter ranges
        if (isNaN(latitude) || isNaN(longitude)) {
            return NextResponse.json(
                { error: 'Invalid latitude or longitude format' },
                { status: 400 }
            );
        }

        if (radius > 50000) {
            return NextResponse.json(
                { error: 'Radius cannot exceed 50000 meters' },
                { status: 400 }
            );
        }

        const plans = (await planService.getActivePlans()).filter(plan => {
            return plan.is_public || plan._groups.some(group => groups.some(g => g.id === group));
        })

        const plansToReturn = await Promise.all(plans.slice(offset, offset + limit).map(async (plan): Promise<MobilePlanResponseDTO> => {
            return await getPlanResponse(plan);
        }));

        const totalCount = plans.length;
        const hasMore = totalCount > offset + limit;

        return NextResponse.json({
            plans: plansToReturn,
            total: totalCount || 0,
            has_more: hasMore
        });

    } catch (error) {
        console.error('Unexpected error in GET /api/mobile/plans:', error);
        return MobileErrors.internalServerError();
    }
}



export async function POST(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const groups = await groupService.getGroupsForUser(session.userId);
        
        const requestData = await request.json();
        const newPlanRequest = {
            ...requestData,
            start_date: new Date(requestData.start_date)
        } as NewPlanRequestDTO;
        
        if (newPlanRequest.groups.some(group => !groups.some(g => g.id === group))) {
            return MobileErrors.badRequest('User is not a member of all the groups');
        }

        if (!newPlanRequest.groups.every(group => { 
            const groupDto = groups.find(g => g.id === group)
            if (groupDto?.allow_members_to_create_plans || groupDto?.creator_id == session.userId || groupDto?.group_type == MobileGroupType.LOCATION_BASED)
                return true;
            return false;
        })) {
            return MobileErrors.badRequest('User is not allowed to create plans in all the groups');
        }

        // Validate required fields
        if (!newPlanRequest.activity_description || !newPlanRequest.start_date || !newPlanRequest.approval_type || !newPlanRequest.location || (!newPlanRequest.groups || newPlanRequest.groups.length === 0) && !newPlanRequest.is_public) {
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
            emoji: emoji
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
            userService.getPublicActivePeople().then(users => {
                users.forEach(user => {
                    if (user.id! !== session.userId) {
                        userIds.add(user.id!);
                    }
                });
            });
        }

        console.log('userIds', userIds);

        if (userIds.size > 0) {

            const currentUser = await userService.getUserById(session.userId);


            const getDateText = (date: Date) => {
                const now = new Date();
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const planDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                const diffDays = Math.floor((planDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                
                if (diffDays === 0) return 'today';
                if (diffDays === 1) return 'tomorrow';
                
                const currentHour = now.getHours();
                if (diffDays === 0 && currentHour >= 18) return 'tonight';
                
                return `on ${date.toLocaleDateString()}`;
            }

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
                    body: `Would you like to: ${planData.activity_description} ${getDateText(planData.start_date)}?`
                },
            });
        }

        return NextResponse.json(await getPlanResponse(createdPlan), { status: 201 });

    } catch (error) {
        console.error('Unexpected error in POST /api/mobile/plans:', error);
        return MobileErrors.internalServerError();
    }
}