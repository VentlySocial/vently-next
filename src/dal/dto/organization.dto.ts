import { PhysicalLocation } from "./physical-location.dto";
import { BaseDTO } from "./base.dto";

// ============================================================================
// ENUMS
// ============================================================================

export enum OrganizationStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    INACTIVE = 'inactive',
}

// ============================================================================
// INTERFACES - ORGANIZATION DTOs
// ============================================================================

export interface OrganizationDTO extends BaseDTO {
    id: string;
    name: string;
    logo_url?: string;
    primary_location?: PhysicalLocation;
    date_created: Date;
    created_by_id?: string;
    status: OrganizationStatus;
}

export interface CreateOrganizationDTO {
    name: string;
    logo_url?: string;
    primary_location?: PhysicalLocation;
    created_by_id?: string;
    status: OrganizationStatus;
}

export interface UpdateOrganizationDTO extends Partial<Omit<OrganizationDTO, 'id' | 'date_created'>> {
    _id: string;
}