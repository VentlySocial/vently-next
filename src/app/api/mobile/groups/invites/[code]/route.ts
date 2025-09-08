import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';

export async function GET(request: NextRequest, { params }: { params: Promise<{ code?: string }> }) {
    try {
        const { code } = await params;

        if (!code) {
            return MobileErrors.badRequest('Invite code is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const group = await groupService.getGroupByInviteCode(code);
        if (!group) {
            return MobileErrors.notFound('Group not found for this invite code');
        }

        return NextResponse.json(await getGroupResponse(group));
    } catch (error) {
        console.error('Error getting group by invite code:', error);
        return MobileErrors.internalServerError();
    }
}
