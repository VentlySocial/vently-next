import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest, { params }: { params: Promise<{ code?: string }> }) {
    const action = 'mobile-groups-invite-get';
    try {
        const { code } = await params;

        if (!code) {
            logger.api.warn('Get group by invite: missing code', { action });
            return MobileErrors.badRequest('Invite code is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Get group by invite: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const group = await groupService.getGroupByInviteCode(code);
        if (!group) {
            logger.api.warn('Get group by invite: not found', { action }, { userId: session.userId });
            return MobileErrors.notFound('Group not found for this invite code');
        }

        logger.api.info('Group by invite code retrieved', { action }, { userId: session.userId, groupId: group.id });
        return NextResponse.json(await getGroupResponse(group));
    } catch (error) {
        logger.api.error('Error getting group by invite code', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
