import { BaseDTO } from "./base.dto";

export type MobileReportType = "user" | "group" | "plan" | "message" | "other";
export type MobileReportStatus = "pending" | "reviewing" | "resolved" | "dismissed";

export interface MobileReportDTO extends BaseDTO {
    id?: string;
    user_id: string;
    report_type: MobileReportType;
    entity_id: string;
    comment?: string;
    status: MobileReportStatus;
}


