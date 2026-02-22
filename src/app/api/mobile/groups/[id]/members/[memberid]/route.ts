import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string, memberid?: string }> }){
  try {
    const { id, memberid } = await params;

    if (!id) return MobileErrors.badRequest('Group ID is required');
    if (!memberid) return MobileErrors.badRequest('Member ID is required');

    const session = await getSessionFromMobileApiRequest(request);
    if (!session) return MobileErrors.unauthorized();

    const userIdToAdd = memberid;

    const group = await groupService.getGroupById(id);
    if (!group) return MobileErrors.notFound('Group');

    // Permission: only creator can add others; members can add self if allowed
    const isCreator = group.creator_id === session.userId;
    const isSelfAdd = userIdToAdd === session.userId;
    const isMemberAdd = group.allow_members_to_invite_others && group._members?.some(a=>a.user_id === session.userId);

    if (!isMemberAdd && !isCreator && !isSelfAdd) return MobileErrors.forbidden();

    const updated = await groupService.addMember(id, userIdToAdd);
    return NextResponse.json(await getGroupResponse(updated));
  } catch (error) {
    logger.api.error('Error adding member to group', { action: 'mobile-groups-add-member-by-id' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string, memberid?: string }> }){
  try {
    const { id, memberid } = await params;
    if (!id) return MobileErrors.badRequest('Group ID is required');
    if (!memberid) return MobileErrors.badRequest('Member ID is required');

    const session = await getSessionFromMobileApiRequest(request);
    if (!session) return MobileErrors.unauthorized();

    const userIdToRemove = memberid;

    const group = await groupService.getGroupById(id);
    if (!group) return MobileErrors.notFound('Group');

    const isCreator = group.creator_id === session.userId;
    const isSelfRemove = userIdToRemove === session.userId;
    const isMemberAdd = group.allow_members_to_invite_others && group._members?.some(a=>a.user_id === session.userId);

    // Permission: creator can remove anyone; members can remove self
    if (!isMemberAdd && !isCreator && !isSelfRemove) return MobileErrors.forbidden();

    const updated = await groupService.removeMember(id, userIdToRemove);
    return NextResponse.json(await getGroupResponse(updated));
  } catch (error) {
    logger.api.error('Error removing member from group', { action: 'mobile-groups-remove-member-by-id' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}


