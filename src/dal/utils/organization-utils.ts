import { OrganizationDTO, StripeIntegrationStatus } from "../dto/organization.dto";

export const organizationHasStripeIntegration = (organization: OrganizationDTO) => {
    return organization.stripe_integration_settings !== undefined;
}

export const organizationHasActiveStripeIntegration = (organization: OrganizationDTO) => {
    return organization.stripe_integration_settings?.status === StripeIntegrationStatus.ACTIVE;
}