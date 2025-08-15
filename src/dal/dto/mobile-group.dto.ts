import { BaseDTO } from "./base.dto";
import { MobileGroupMemberRole, MobileGroupType } from "./mobile-common.dto";
import { PhysicalLocation } from "./physical-location.dto";

export interface MobileGroupMemberFromContactListEntryDTO {
  phone_number: string;
  name: string;
}



export interface MobileGroupMemberDTO {
  user_id: string;
  role: MobileGroupMemberRole;
  joined_at: Date;
  last_active: Date;
}

export interface MobileGroupDTO extends BaseDTO {
  id?: string;
  name: string;
  group_type: MobileGroupType;
  allow_members_to_invite_others: boolean;
  allow_members_to_create_plans: boolean;
  creator_id: string;
  location?: PhysicalLocation;
  _members?: MobileGroupMemberDTO[];
}
