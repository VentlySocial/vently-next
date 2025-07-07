import 'server-only'

import { organizationRepository, OrganizationRepository } from '../repositories/organization-repository';
import { OrganizationModel, OrganizationDocument, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument } from '@/infrastructure/mongodb/models/organization';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { OrganizationDTO } from '../dto/organization.dto';
import { getSession } from '@/lib/session';

export class OrganizationService extends BaseService<OrganizationDTO, OrganizationDocument, (doc: OrganizationDocument) => OrganizationDTO, typeof OrganizationDTOToOrganizationDocument, OrganizationRepository> {

    constructor() {
        super(OrganizationModel, organizationRepository, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument);
    }

    /**
     * Create a new organization
     * @param organizationData - The organization data to create
     * @returns The created organization
     */
    async createOrganization(organizationData: OrganizationDTO): Promise<OrganizationDTO> {
        try {
            return await this.repository.createOrganization(organizationData);
        } catch (error) {
            console.error('Failed to create organization', error);
            throw new ServiceError('Failed to create organization');
        }
    }

    /**
     * Get an organization by its ID
     * @param organizationId - The ID of the organization to retrieve
     * @returns The organization if found, null otherwise
     */
    async getOrganizationById(organizationId: string): Promise<OrganizationDTO | null> {
        try {
            return await this.repository.findById(organizationId);
        } catch (error) {
            console.error('Failed to get organization by ID', error);
            throw new ServiceError('Failed to get organization by ID');
        }
    }

    async getVentlyOrganization(): Promise<OrganizationDTO | null> {
        try {
            return await this.repository.findVentlyOrganization();
        } catch (error) {
            console.error('Failed to get vently organization', error);
            throw new ServiceError('Failed to get vently organization');
        }
    }

    /**
     * Update an existing organization
     * @param organizationData - The organization data to update
     * @returns The updated organization
     * @throws {ServiceError} If the organization is not found or update fails
     */
    async updateOrganization(organizationData: OrganizationDTO): Promise<OrganizationDTO> {
        try {

            const session = await getSession()
            if (!session) {
                throw new ServiceError('User not authenticated');
            }

            const userOrganization = session.organizations.find(org => org.organization_id === organizationData.id);
            if (!userOrganization) {
                throw new ServiceError('User does not have access to this organization');
            }

            if (userOrganization.role !== 'admin' && userOrganization.role !== 'owner') {
                throw new ServiceError('User does not have permission to update this organization');
            }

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