import { userService } from "@/dal/services/user-service";
import { MobileGroupDTO, MobileGroupMemberDTO } from "../../mobile-group.dto";

export interface MobileGroupMemberResponseDTO extends MobileGroupMemberDTO {
  name?: string;
  photo_id?: string;
}

export interface MobileGroupResponseDTO extends MobileGroupDTO {
    creator_name?: string;
    creator_photo_id?: string
    members: MobileGroupMemberResponseDTO[];
}

export interface MobileGroupMemberFromContactListEntryResponseDTO {
  phone_number: string;
  name: string;
  user_id: string;
  photo_id?: string;
  is_on_app: boolean;
}

export interface NewGroupResponseDTO extends MobileGroupDTO {    
  creator_name?: string;
  creator_photo_id?: string
  members: MobileGroupMemberFromContactListEntryResponseDTO[];
}

export async function getGroupResponse(group: MobileGroupDTO): Promise<MobileGroupResponseDTO> {
  const creator = await userService.getNameAndPhotoForUser(group.creator_id);

  return {
      ...group,
      creator_name: creator?.name,
      creator_photo_id: creator?.photo,
      members: (await Promise.all(group._members?.map(async member => {
          const user = await userService.getNameAndPhotoForUser(member.user_id);
          const member_response: MobileGroupMemberResponseDTO = {
              user_id: member.user_id,
              name: user?.name,
              photo_id: user?.photo,
              role: member.role,
              joined_at: member.joined_at,
              last_active: member.last_active
          }
          return member_response;
      }) || []) as MobileGroupMemberResponseDTO[])
  }

}