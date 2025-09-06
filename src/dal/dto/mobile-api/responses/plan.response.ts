import { MobilePlanDTO } from "../../mobile-plan.dto";
import { MobileEventResponseDTO } from "./event.response";
import { userService } from "@/dal/services/user-service";


export async function getPlanResponse(plan: MobilePlanDTO): Promise<MobilePlanResponseDTO> {
    const creator = await userService.getNameAndPhotoForUser(plan.creator_id);

    return {
        ...plan,
        creator_name: creator?.name,
        creator_photo_id: creator?.photo,
        groups: plan._groups,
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

export interface MobilePlanParticipantResponseDTO 
{
    user_id: string;
    name: string;
    photo_id?: string;
}

export interface MobilePlanResponseDTO extends MobilePlanDTO {
    creator_name?: string;
    creator_photo_id?: string;
    participants: MobilePlanParticipantResponseDTO[];
    groups: string[];
    event?: MobileEventResponseDTO;
}