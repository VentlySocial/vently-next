import { getGroupResponse } from "@/dal/dto/mobile-api/responses/group.response";
import { getSessionFromMobileApiRequest } from "@/lib/session/mobile-session";
import { MobileErrors } from "@/lib/mobile-errors";
import { NextRequest, NextResponse } from "next/server";
import { groupService } from "@/dal/services/mobile/group-service";
import { UpdateGroupRequestDTO } from "@/dal/dto/mobile-api/requests/update-group.request";
import { MobileGroupDTO } from "@/dal/dto/mobile-group.dto";
import { logger } from "@/lib/logger";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    const action = 'mobile-groups-delete';
    try {
        const { id } = await params;

        if (!id) {
            logger.api.warn('Delete group: missing id', { action });
            return MobileErrors.badRequest('Group ID is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Delete group: unauthorized', { action }, { groupId: id });
            return MobileErrors.unauthorized();
        }

        const group = await groupService.getGroupById(id);
        if (!group) {
            logger.api.warn('Delete group: not found', { action }, { groupId: id });
            return MobileErrors.notFound('Group');
        }

        if (group.creator_id !== session.userId) {
            logger.api.warn('Delete group: forbidden', { action }, { userId: session.userId, groupId: id });
            return MobileErrors.forbidden();
        }

        await groupService.deleteGroup(id);

        logger.api.info('Group deleted', { action }, { userId: session.userId, groupId: id });
        return NextResponse.json({ success: true });
    } catch (error) {
        logger.api.error('Error deleting group', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    const action = 'mobile-groups-get';
    try {
        const { id } = await params;
        if (!id) {
            logger.api.warn('Get group: missing id', { action });
            return MobileErrors.badRequest('Group ID is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Get group: unauthorized', { action }, { groupId: id });
            return MobileErrors.unauthorized();
        }

        const group = await groupService.getGroupById(id);
        if (!group) {
            logger.api.warn('Get group: not found', { action }, { groupId: id });
            return MobileErrors.notFound('Group');
        }

        if (group.creator_id !== session.userId && (group._members && !group._members.some(member => member.user_id === session.userId))) {
            logger.api.warn('Get group: forbidden', { action }, { userId: session.userId, groupId: id });
            return MobileErrors.forbidden();
        }

        logger.api.info('Group retrieved', { action }, { userId: session.userId, groupId: id });
        return NextResponse.json(await getGroupResponse(group));
    } catch (error) {
        logger.api.error('Error getting group', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    const action = 'mobile-groups-update';
    try {
        const { id } = await params;
        if (!id) {
            logger.api.warn('Update group: missing id', { action });
            return MobileErrors.badRequest('Group ID is required');
        }
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Update group: unauthorized', { action }, { groupId: id });
            return MobileErrors.unauthorized();
        }

        const body: UpdateGroupRequestDTO = await request.json();

        const existing = await groupService.getGroupById(id);
        if (!existing) {
            logger.api.warn('Update group: not found', { action }, { groupId: id });
            return MobileErrors.notFound('Group');
        }

        if (existing.creator_id !== session.userId) {
            logger.api.warn('Update group: forbidden', { action }, { userId: session.userId, groupId: id });
            return MobileErrors.forbidden();
        }

        const updatePayload: Partial<MobileGroupDTO> = { id };
        if (typeof body.name === 'string') updatePayload.name = body.name;
        if (typeof body.group_type === 'string') updatePayload.group_type = body.group_type as MobileGroupDTO['group_type'];
        if (typeof body.allow_members_to_invite_others === 'boolean') updatePayload.allow_members_to_invite_others = body.allow_members_to_invite_others;
        if (typeof body.allow_members_to_create_plans === 'boolean') updatePayload.allow_members_to_create_plans = body.allow_members_to_create_plans;

        const updated = await groupService.updateGroup(updatePayload);

        logger.api.info('Group updated', { action }, { userId: session.userId, groupId: id });
        return NextResponse.json(await getGroupResponse(updated));
    } catch (error) {
        logger.api.error('Error updating group', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}