import { MobilePlanDTO } from "../../mobile-plan.dto";
import { MobileEventResponseDTO } from "./event.response";
import { MobileGroupResponseDTO } from "./group.response";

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
    groups: MobileGroupResponseDTO[];
    event?: MobileEventResponseDTO;
}