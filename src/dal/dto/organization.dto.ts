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

export enum StripeIntegrationStatus {
    UNKNOWN = 'unknown',
    ONBOARDING = 'onboarding',
    ACTIVE = 'active',
    INACTIVE = 'inactive',
}
export interface StripeItegrationSettings {
    status: StripeIntegrationStatus;
    stripe_account_id: string;
}

export interface OrganizationDTO extends BaseDTO {
    id: string;
    name: string;
    logo_url?: string;
    primary_location?: PhysicalLocation;
    date_created: Date;
    created_by_id?: string;
    status: OrganizationStatus;
    stripe_integration_settings?: StripeItegrationSettings;
}

export interface CreateOrganizationDTO {
    name: string;
    logo_url?: string;
    primary_location?: PhysicalLocation;
    created_by_id?: string;
    status: OrganizationStatus;
}

export interface UpdateOrganizationDTO extends Partial<Omit<OrganizationDTO, 'id' | 'date_created'>> {
    id: string;
}