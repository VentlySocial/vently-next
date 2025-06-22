import { organizationRepository, OrganizationRepository } from '../repositories/organization-repository';
import { Organization, OrganizationDocument, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument } from '@/infrastructure/mongodb/models/organization';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { OrganizationDTO } from '../dto/organization.dto';

export class OrganizationService extends BaseService<OrganizationDTO, OrganizationDocument, (doc: OrganizationDocument) => OrganizationDTO, typeof OrganizationDTOToOrganizationDocument, OrganizationRepository> {

    constructor() {
        super(Organization, organizationRepository, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument);
    }

/**
 * Create a new organization
 * @param organizationData - The organization data to create
 * @returns The created organization
 */
async createOrganization(organizationData: Partial<OrganizationDTO>): Promise<OrganizationDTO> {
    try {
        return await this.repository.createOrganization(organizationData);
    } catch (error) {
        console.error('Failed to create organization', error);
        throw new ServiceError('Failed to create organization');
    }
}
}

// Export a singleton instance
export const organizationService = new OrganizationService(); 