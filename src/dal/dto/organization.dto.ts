import Location from "./location";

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

export interface OrganizationDTO {
    id: string;
    name: string;
    logo_url?: string;
    primary_location?: Location;
    date_created: Date;
    created_by_id: string;
    owners: string[];
    status: OrganizationStatus;
}

export interface CreateOrganizationDTO extends Omit<OrganizationDTO, 'date_created'> {
    name: string;
    logo_url?: string;
    primary_location: Location;
    created_by_id: string;
    owners: string[];
    status: OrganizationStatus;
}

export interface UpdateOrganizationDTO extends Partial<Omit<OrganizationDTO, 'date_created' | 'created_by_id'>> {
    id: string;
}
