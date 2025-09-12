import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';

export async function POST(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);

        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { searchParams } = new URL(request.url);
        const invite_code = searchParams.get('invite_code');

        if (!invite_code) {
            return MobileErrors.badRequest('Invite code is required');
        }

        // Find the group by invite code
        const groups = await groupService.find({ invite_code });
        
        if (groups.length === 0) {
            return MobileErrors.badRequest('Invalid invite code');
        }

        const group = groups[0];

        // Check if user is already a member
        const isAlreadyMember = group._members?.some(member => member.user_id === session.userId);
        
        if (isAlreadyMember) {
            return MobileErrors.badRequest('User is already a member of this group');
        }

        const updatedGroup = await groupService.addMember(group.id!, session.userId);

        if (!updatedGroup) {
            return MobileErrors.internalServerError('Failed to join group');
        }

        const groupResponse = await getGroupResponse(updatedGroup);

        return NextResponse.json(groupResponse);
    } catch (error) {
        console.error('Error joining group:', error);
        return MobileErrors.internalServerError();
    }
}
