import { BaseDTO } from "./base.dto";
import { PhysicalLocation } from "./physical-location.dto";
import { MobileApprovalType, MobilePlanStatus } from "./mobile-common.dto";

export interface MobilePlanDTO extends BaseDTO {
  id?: string;
  creator_id: string;
  activity_description: string;
  start_date: Date;
  location: PhysicalLocation;
  _groups: string[];
  approval_type: MobileApprovalType;
  status?: MobilePlanStatus;
  _participants?: string[];
  event_id?: string;
  is_public: boolean;
  emoji: string;
  description?: string;
}

