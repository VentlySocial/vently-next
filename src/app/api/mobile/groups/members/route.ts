import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
    const action = 'mobile-groups-join';
    try {
        const session = await getSessionFromMobileApiRequest(request);

        if (!session) {
            logger.api.warn('Join group: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const { searchParams } = new URL(request.url);
        const invite_code = searchParams.get('invite_code');

        if (!invite_code) {
            logger.api.warn('Join group: missing invite_code', { action });
            return MobileErrors.badRequest('Invite code is required');
        }

        // Find the group by invite code
        const groups = await groupService.find({ invite_code });

        if (groups.length === 0) {
            logger.api.warn('Join group: invalid invite code', { action }, { userId: session.userId });
            return MobileErrors.badRequest('Invalid invite code');
        }

        const group = groups[0];

        // Check if user is already a member
        const isAlreadyMember = group._members?.some(member => member.user_id === session.userId);

        if (isAlreadyMember) {
            logger.api.warn('Join group: already a member', { action }, { userId: session.userId, groupId: group.id });
            return MobileErrors.badRequest('User is already a member of this group');
        }

        const updatedGroup = await groupService.addMember(group.id!, session.userId);

        if (!updatedGroup) {
            logger.api.error('Join group: addMember failed', { action }, { userId: session.userId, groupId: group.id });
            return MobileErrors.internalServerError('Failed to join group');
        }

        const groupResponse = await getGroupResponse(updatedGroup);

        logger.api.info('User joined group', { action }, { userId: session.userId, groupId: group.id });
        return NextResponse.json(groupResponse);
    } catch (error) {
        logger.api.error('Error joining group', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
