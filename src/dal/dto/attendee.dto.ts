import { BaseDTO } from "./base.dto";

// ============================================================================
// ENUMS
// ============================================================================

export enum MobilePlatforms {
    ANDROID = 'android',
    IOS = 'ios',
}

export enum AttendeeStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    NEWLY_CREATED = 'newly_created',
    DELETED = 'deleted',
    SUSPENDED = 'suspended',
    BANNED = 'banned',
}

// ============================================================================
// INTERFACES - ENTITIES
// ============================================================================

export interface AttendeeEventTransaction {
    id?: string;
    event_id: string;
    transaction_id: string;
    transaction_date: Date;
}

export interface MobilePushToken {
    id?: string;
    platform: MobilePlatforms;
    token: string;
    date_created: Date;
    is_active: boolean;
}

// ============================================================================
// INTERFACES - ATTENDEE DTOs
// ============================================================================

export interface AttendeeDTO extends BaseDTO {
    id?: string;
    user_id?: string;
    organization_id: string;
    event_transactions?: AttendeeEventTransaction[];
    first_activity_date?: Date;
    sms_opt_in: boolean;
    email_opt_in: boolean;
    push_opt_in: boolean;
    mobile_push_tokens?: MobilePushToken[];
    status: AttendeeStatus;
}