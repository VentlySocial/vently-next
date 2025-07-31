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
    PENDING_APPROVAL = 'pending_approval',
    ACTIVE = 'active',
    INACTIVE = 'inactive',
}
export interface StripeItegrationSettings {
    status: StripeIntegrationStatus;
    stripe_account_id: string;
}

export interface OrganizationDTO extends BaseDTO {
    id?: string;
    name: string;
    username: string;
    logo_url?: string;
    bio?: string;
    cover_image_id?: string;
    primary_location?: PhysicalLocation;
    date_created: Date;
    created_by_id?: string;
    status: OrganizationStatus;
    stripe_integration_settings?: StripeItegrationSettings;
    allow_stripe?: boolean;
}