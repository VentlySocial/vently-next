import { userService } from "@/dal/services/user-service";
import { MobileGroupDTO, MobileGroupMemberDTO } from "../../mobile-group.dto";

export interface MobileGroupMemberResponseDTO extends MobileGroupMemberDTO {
  name: string;
  photo_id?: string;
}

export interface MobileGroupResponseDTO extends MobileGroupDTO {
    creator_name?: string;
    creator_photo_id?: string
    members: MobileGroupMemberResponseDTO[];
}

export async function getGroupResponse(group: MobileGroupDTO): Promise<MobileGroupResponseDTO> {
  const creator = await userService.getNameAndPhotoForUser(group.creator_id);

  return {
      ...group,
      creator_name: creator?.name,
      creator_photo_id: creator?.photo,
      members: (await Promise.all(group._members?.map(async member => {
          return getGroupMemberResponse(member);
      }) || []) as MobileGroupMemberResponseDTO[])
  }

}

export async function getGroupMemberResponse(member: MobileGroupMemberDTO): Promise<MobileGroupMemberResponseDTO> {
  const user = await userService.getNameAndPhotoForUser(member.user_id);
  return {
    ...member,
    name: user?.name,
    photo_id: user?.photo,
  }
}