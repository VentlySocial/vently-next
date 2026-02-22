import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { NewGroupRequestDTO } from '@/dal/dto/mobile-api/requests/new-group.request';
import { MobileGroupDTO } from '@/dal/dto/mobile-group.dto';
import { MobileGroupMemberRole } from '@/dal/dto/mobile-common.dto';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    const action = 'mobile-groups-list';
    try {
        const session = await getSessionFromMobileApiRequest(request);

        if (!session) {
            logger.api.warn('List groups: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const groups = await groupService.getGroupsForUser(session.userId);

        const groupsToReturn = await Promise.all(groups.map(async (group) => {
            return getGroupResponse(group);
        }));

        logger.api.info('Groups listed', { action }, { userId: session.userId, count: groupsToReturn.length });
        return NextResponse.json(groupsToReturn);
    } catch (error) {
        logger.api.error('Error getting groups', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

export async function POST(request: NextRequest) {
    const action = 'mobile-groups-create';
    try {
        const session = await getSessionFromMobileApiRequest(request);

        if (!session) {
            logger.api.warn('Create group: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const body = await request.json() as NewGroupRequestDTO;

        let group: MobileGroupDTO = {
            name: body.name,
            group_type: body.group_type,
            allow_members_to_invite_others: body.allow_members_to_invite_others,
            allow_members_to_create_plans: body.allow_members_to_create_plans,
            creator_id: session.userId,
            _members: body.members.map(member => ({
                user_id: member,
                role: MobileGroupMemberRole.MEMBER,
                joined_at: new Date(),
                last_active: new Date(),
            })),
            invite_code: await groupService.getInviteCode(),
        }

        group._members!.push({
            user_id: session.userId,
            role: MobileGroupMemberRole.OWNER,
            joined_at: new Date(),
            last_active: new Date(),
        })

        group = await groupService.createGroup(group);

        if (!group) {
            logger.api.error('Create group: createGroup returned null', { action }, { userId: session.userId });
            return MobileErrors.badRequest('Failed to create group');
        }

        const group_response = await getGroupResponse(group);

        logger.api.info('Group created', { action }, { userId: session.userId, groupId: group.id });
        return NextResponse.json(group_response);
    } catch (error) {
        logger.api.error('Error creating group', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
