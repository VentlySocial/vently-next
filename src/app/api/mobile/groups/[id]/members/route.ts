import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
  const action = 'mobile-groups-add-member';
  try {
    const { id } = await params;

    if (!id) {
      logger.api.warn('Add member: missing group id', { action });
      return MobileErrors.badRequest('Group ID is required');
    }

    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
      logger.api.warn('Add member: unauthorized', { action }, { groupId: id });
      return MobileErrors.unauthorized();
    }

    const userIdToAdd = session.userId;

    const group = await groupService.getGroupById(id);
    if (!group) {
      logger.api.warn('Add member: group not found', { action }, { groupId: id });
      return MobileErrors.notFound('Group');
    }

    // Permission: only creator can add others; members can add self if allowed
    const isCreator = group.creator_id === session.userId;
    const isSelfAdd = userIdToAdd === session.userId;

    if (!isCreator && !isSelfAdd) {
      logger.api.warn('Add member: forbidden', { action }, { userId: session.userId, groupId: id });
      return MobileErrors.forbidden();
    }
    if (isSelfAdd && !isCreator && !group.allow_members_to_invite_others) {
      logger.api.warn('Add member: not allowed to invite', { action }, { userId: session.userId, groupId: id });
      return MobileErrors.forbidden();
    }

    const updated = await groupService.addMember(id, userIdToAdd);
    logger.api.info('Member added to group', { action }, { userId: session.userId, groupId: id, addedUserId: userIdToAdd });
    return NextResponse.json(await getGroupResponse(updated));
  } catch (error) {
    logger.api.error('Error adding member to group', { action }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
  const action = 'mobile-groups-remove-member';
  try {
    const { id } = await params;
    if (!id) {
      logger.api.warn('Remove member: missing group id', { action });
      return MobileErrors.badRequest('Group ID is required');
    }

    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
      logger.api.warn('Remove member: unauthorized', { action }, { groupId: id });
      return MobileErrors.unauthorized();
    }

    const userIdToRemove = session.userId;

    const group = await groupService.getGroupById(id);
    if (!group) {
      logger.api.warn('Remove member: group not found', { action }, { groupId: id });
      return MobileErrors.notFound('Group');
    }

    const isCreator = group.creator_id === session.userId;
    const isSelfRemove = userIdToRemove === session.userId;

    // Permission: creator can remove anyone; members can remove self
    if (!isCreator && !isSelfRemove) {
      logger.api.warn('Remove member: forbidden', { action }, { userId: session.userId, groupId: id });
      return MobileErrors.forbidden();
    }

    const updated = await groupService.removeMember(id, userIdToRemove);
    logger.api.info('Member removed from group', { action }, { userId: session.userId, groupId: id, removedUserId: userIdToRemove });
    return NextResponse.json(await getGroupResponse(updated));
  } catch (error) {
    logger.api.error('Error removing member from group', { action }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}


