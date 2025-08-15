import { MobileGroupType } from "../../mobile-common.dto";
import { MobileGroupMemberFromContactListEntryDTO } from "../../mobile-group.dto";

export interface NewGroupRequestDTO {
    name: string;
    group_type: MobileGroupType;
    allow_members_to_invite_others: boolean;
    allow_members_to_create_plans: boolean;
    members: MobileGroupMemberFromContactListEntryDTO[];
}