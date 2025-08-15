import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { planService } from '@/dal/services/mobile/plan-service';
import { groupService } from '@/dal/services/mobile/group-service';
import { MobileGroupType } from '@/dal/dto/mobile-common.dto';
import { MobileGroupDTO } from '@/dal/dto/mobile-group.dto';
import { MobilePlanParticipantResponseDTO, MobilePlanResponseDTO } from '@/dal/dto/mobile-api/responses/plan.response';
import { userService } from '@/dal/services/user-service';
import { MobilePlanDTO } from '@/dal/dto/mobile-plan.dto';  
import { getGroupResponse, MobileGroupResponseDTO } from '@/dal/dto/mobile-api/responses/group.response';

export async function getPlanResponse(plan: MobilePlanDTO): Promise<MobilePlanResponseDTO> {
    const creator = await userService.getNameAndPhotoForUser(plan.creator_id);

    return {
        ...plan,
        creator_name: creator?.name,
        creator_photo_id: creator?.photo,
        groups: (await Promise.all(plan._groups.map(async group => {
            const groupDto = await groupService.getGroupById(group);
            if (!groupDto) {
                return null;
            }
            return await getGroupResponse(groupDto);
        }))).filter(group => group !== null) as MobileGroupResponseDTO[],
        participants: (await Promise.all(plan._participants?.map(async participant => {
            const user = await userService.getNameAndPhotoForUser(participant);
            const particpant_response: MobilePlanParticipantResponseDTO = {
                user_id: participant,
                name: user?.name,
                photo_id: user?.photo
            }
            return particpant_response;
        }) || []) as MobilePlanParticipantResponseDTO[])
    }

}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return MobileErrors.badRequest('Plan ID is required');
        }

        const plan = await planService.getPlanById(id);
        if (!plan) {
            return MobileErrors.notFound('Plan not found');
        }

        const session = await getSessionFromMobileApiRequest(request);
        let user_groups: MobileGroupDTO[] = []

        if (session) {
            user_groups = await groupService.getGroupsForUser(session.userId);
        }

        if (!plan._groups.some(async group => {
            const groupDto = await groupService.getGroupById(group);

            if (groupDto?.group_type === MobileGroupType.LOCATION_BASED)
                return true;

            if (user_groups.some(g => g.id === group))
                return true;

            return false;
        })) {
            return MobileErrors.forbidden();
        }

        return NextResponse.json(await getPlanResponse(plan));
    } catch (error) {
        console.error('Error getting plan:', error);
        return MobileErrors.internalServerError();
    }
}
