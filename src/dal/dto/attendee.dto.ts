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
    event_id: string;
    transaction_id: string;
    transaction_date: Date;
}

export interface AttendeeOrganizationRelationship {
    organization_id: string;
    event_transactions?: AttendeeEventTransaction[];
    first_activity_date?: Date;
    sms_opt_in: boolean;
    email_opt_in: boolean;
    push_opt_in: boolean;
}

export interface MobilePushToken {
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
    phone_number: string;
    first_name: string;
    last_name?: string;
    email?: string;
    instagram_handle?: string;
    photo_id?: string;
    organization_relationships?: AttendeeOrganizationRelationship[];
    mobile_push_tokens?: MobilePushToken[];
    status: AttendeeStatus;
    date_created: Date;
    last_active: Date;
}

export interface CreateAttendeeDTO extends Omit<AttendeeDTO, 'id' | 'date_created' | 'last_active'> {
    phone_number: string;
    first_name: string;
    last_name?: string;
    email?: string;
    instagram_handle?: string;
    photo_id?: string;
    organization_relationships?: AttendeeOrganizationRelationship[];
    mobile_push_tokens?: MobilePushToken[];
    status: AttendeeStatus;
}

export interface UpdateAttendeeDTO extends Partial<Omit<AttendeeDTO, 'id' | 'date_created' | 'last_active'>> {
    id: string;
}