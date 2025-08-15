import { BaseDTO } from "./base.dto";
import { MobilePlanDateTimeType } from "./mobile-common.dto";
import { PhysicalLocation } from "./physical-location.dto";
import { MobileApprovalType, MobilePlanStatus } from "./mobile-common.dto";

export interface MobilePlanDateTimeDTO {
  type: MobilePlanDateTimeType;
  start_date: Date;
}

export interface MobilePlanDTO extends BaseDTO {
  id?: string;
  creator_id: string;
  activity_description: string;
  when: MobilePlanDateTimeDTO;
  location: PhysicalLocation;
  _groups: string[];
  approval_type: MobileApprovalType;
  status?: MobilePlanStatus;
  _participants?: string[];
}

