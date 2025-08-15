import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { MobileApprovalType, MobilePlanDateTimeType } from "../../mobile-common.dto";

export interface NewPlanRequestDTO {
    activity_description: string;
    event_id?: string;
    type: MobilePlanDateTimeType;
    start_date: Date;
    approval_type: MobileApprovalType;
    location: PhysicalLocation;
    groups: string[];
}