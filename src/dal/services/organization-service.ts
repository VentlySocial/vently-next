import 'server-only'

import { OrganizationModel, OrganizationDocument, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument } from '@/infrastructure/mongodb/models/organization';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { OrganizationDTO, OrganizationStatus } from '../dto/organization.dto';
import { getSession } from '@/lib/session';

export class OrganizationService extends BaseService<OrganizationDTO, OrganizationDocument, typeof OrganizationDocumentToDTO, typeof OrganizationDTOToOrganizationDocument> {

    constructor() {
        super(OrganizationModel, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument);
    }

    /**
     * Create a new organization
     * @param organizationData - The organization data to create
     * @returns The created organization
     */
    async createOrganization(organizationData: OrganizationDTO): Promise<OrganizationDTO> {
        try {
            return await this.create(organizationData);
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
            return await this.findById(organizationId);
        } catch (error) {
            console.error('Failed to get organization by ID', error);
            throw new ServiceError('Failed to get organization by ID');
        }
    }

    async getVentlyOrganization(): Promise<OrganizationDTO | null> {
        try {
            return await this.findOne({ name: 'Vently' });
        } catch (error) {
            console.error('Failed to get vently organization', error);
            throw new ServiceError('Failed to get vently organization');
        }
    }

    /**
     * Get an organization by its username
     * @param username - The username of the organization to retrieve
     * @returns The organization if found, null otherwise
     */
    async getOrganizationByUsername(username: string): Promise<OrganizationDTO | null> {
        try {
            return await this.findOne({ username });
        } catch (error) {
            console.error('Failed to get organization by username', error);
            throw new ServiceError('Failed to get organization by username');
        }
    }

    async checkUsernameAvailability(username: string, organizationId?: string): Promise<boolean> {
        try {
            const organization = await this.findOne({ username, _id: { $ne: organizationId } });
            return organization ? false : true;
        } catch (error) {
            console.error('Failed to check username availability', error);
            throw new ServiceError('Failed to check username availability');        
        }
    }

    /**
     * Update an existing organization
     * @param organizationData - The organization data to update
     * @returns The updated organization
     * @throws {ServiceError} If the organization is not found or update fails
     */
    async updateOrganization(organizationData: Partial<OrganizationDTO>): Promise<OrganizationDTO> {
        try {

            const session = await getSession()
            if (!session) {
                throw new ServiceError('User not authenticated');
            }

            const userOrganization = session.hostOrganizations.find(org => org.organization_id === organizationData.id);
            if (!userOrganization) {
                throw new ServiceError('User does not have access to this organization');
            }

            if (userOrganization.role !== 'admin' && userOrganization.role !== 'owner') {
                throw new ServiceError('User does not have permission to update this organization');
            }

            const updatedOrganization = await this.update(organizationData.id!, organizationData);
            if (!updatedOrganization) {
                throw new ServiceError('Organization not found');
            }
            return updatedOrganization;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to update organization', error);
            throw new ServiceError('Failed to update organization');
        }
    }

    async removeStripeIntegrationSettings(organizationId: string): Promise<void> {
        try {
            await this.update(organizationId, { stripe_integration_settings: undefined });
        } catch (error) {
            console.error('Failed to remove stripe integration settings', error);
            throw new ServiceError('Failed to remove stripe integration settings');
        }
    }

    /**
     * Get organizations by an array of organization IDs
     * @param ids - Array of organization IDs
     * @returns Array of OrganizationDTOs
     * @throws {ServiceError} If fetching organizations fails
     */
    async getOrganizationsByIds(ids: string[]): Promise<OrganizationDTO[]> {
        try {
            if (!ids || ids.length === 0) return [];
            const organizations = await this.find({ _id: { $in: ids } });
            return organizations;
        } catch (error) {
            console.error('Failed to get organizations by ids', error);
            throw new ServiceError('Failed to get organizations by ids');
        }
    }

    async deleteOrganization(organizationId: string): Promise<void> {
        try {
            const organization = await this.getOrganizationById(organizationId);
            if (!organization) {
                throw new ServiceError('Organization not found');
            }

            if (organization.status === OrganizationStatus.ACTIVE) {
                organization.status = OrganizationStatus.INACTIVE;
                await this.update(organizationId, organization);
            }

        } catch (error) {
            console.error('Failed to delete organization', error);
            throw new ServiceError('Failed to delete organization');
        }
    }

    async getAllOrganizationsForAdmin(): Promise<OrganizationDTO[]> {
        try {
            return await this.find({});
        } catch (error) {
            console.error('Failed to get all organizations for admin', error);
            throw new ServiceError('Failed to get all organizations for admin');
        }
    }
}

// Export a singleton instance
export const organizationService = new OrganizationService(); 