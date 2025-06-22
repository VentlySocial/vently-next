import { organizationRepository, OrganizationRepository } from '../repositories/organization-repository';
import { Organization, OrganizationDocument, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument } from '@/infrastructure/mongodb/models/organization';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { OrganizationDTO, UpdateOrganizationDTO } from '../dto/organization.dto';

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

    /**
     * Update an existing organization
     * @param organizationData - The organization data to update
     * @returns The updated organization
     * @throws {ServiceError} If the organization is not found or update fails
     */
    async updateOrganization(organizationData: UpdateOrganizationDTO): Promise<OrganizationDTO> {
        try {
            return await this.repository.updateOrganization(organizationData);
        } catch (error) {
            if (error instanceof Error && error.message === 'Organization not found') {
                throw new ServiceError('Organization not found');
            }
            console.error('Failed to update organization', error);
            throw new ServiceError('Failed to update organization');
        }
    }
}

// Export a singleton instance
export const organizationService = new OrganizationService(); 