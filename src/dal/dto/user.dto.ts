import { BaseDTO } from "./base.dto";
import { PhysicalLocation } from "./physical-location.dto";

// ============================================================================
// ENUMS
// ============================================================================

export enum ProfileVisibility {
    PUBLIC = 'public',
    PRIVATE = 'private',
}

export enum UserStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    DELETED = 'deleted',
    SUSPENDED = 'suspended',
    BANNED = 'banned',
}

export enum OrganizationRole {
    NONE = 'none',
    OWNER = 'owner',
    ADMIN = 'admin',
    VOLUNTEER = 'volunteer',
}

// ============================================================================
// INTERFACES - ENTITIES
// ============================================================================

export interface OrganizationMembership {
    id?: string;
    organization_id: string;
    role: OrganizationRole;
}

// ============================================================================
// INTERFACES - USER DTOs
// Users are hosts and are associated with organizations.
// ============================================================================

export interface UserDTO extends BaseDTO {
    id?: string;
    phone_number: string;
    email?: string;
    first_name: string;
    last_name?: string;
    profile_photo_id?: string;
    instagram?: string;
    date_created: Date;
    organizations?: OrganizationMembership[];
    status: UserStatus;
    profile_visibility: ProfileVisibility;
    has_logged_in: boolean;
    last_location?: PhysicalLocation;
    notify_of_nearby_plans: boolean;
    blocked_user_ids?: string[];
}