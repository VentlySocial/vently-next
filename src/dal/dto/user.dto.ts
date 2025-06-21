import { BaseDTO, UpdateBaseDTO } from "./base.dto";

// ============================================================================
// ENUMS
// ============================================================================

export enum UserStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    DELETED = 'deleted',
    SUSPENDED = 'suspended',
    BANNED = 'banned',
}

export enum OrganizationRole {
    OWNER = 'owner',
    ADMIN = 'admin',
    VOLUNTEER = 'volunteer',
}

// ============================================================================
// INTERFACES - ENTITIES
// ============================================================================

export interface OrganizationMembership {
    organization_id: string;
    role: OrganizationRole;
}

// ============================================================================
// INTERFACES - USER DTOs
// Users are hosts and are associated with organizations.
// ============================================================================

export interface UserDTO extends BaseDTO {
    id: string;
    phone_number: string;
    email?: string;
    first_name: string;
    last_name?: string;
    profile_photo_id?: string;
    date_created: Date;
    organizations?: OrganizationMembership[];
    status: UserStatus;
}

export interface CreateUserDTO extends BaseDTO {
    phone_number: string;
    email?: string;
    first_name: string;
    last_name?: string;
    profile_photo_id?: string;
    organizations?: OrganizationMembership[];
    status: UserStatus;
}

export interface UpdateUserDTO extends UpdateBaseDTO {
    phone_number: string;
    email?: string;
    first_name: string;
    last_name?: string;
    profile_photo_id?: string;
    organizations?: OrganizationMembership[];
    status: UserStatus;
}