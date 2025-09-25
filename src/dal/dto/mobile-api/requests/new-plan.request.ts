import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { MobileApprovalType } from "../../mobile-common.dto";

export interface NewPlanRequestDTO {
    activity_description: string;
    event_id?: string;
    start_date: Date;
    approval_type: MobileApprovalType;
    location: PhysicalLocation;
    groups: string[];
    is_public: boolean;
    description: string;
}