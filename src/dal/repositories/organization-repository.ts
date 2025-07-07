import { OrganizationDocument, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument } from '@/infrastructure/mongodb/models/organization';
import { BaseRepository } from './base-repository';
import { OrganizationDTO } from '@/dal/dto/organization.dto';


export class OrganizationRepository extends BaseRepository<OrganizationDocument, OrganizationDTO, typeof OrganizationDocumentToDTO, typeof OrganizationDTOToOrganizationDocument> {
    constructor() {
        super("Organization", OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument);
    }

    /**
     * Create a new organization
     * @param organizationData - The organization data to create
     * @returns The created organization
     */
    async createOrganization(organizationData: OrganizationDTO): Promise<OrganizationDTO> {
        await this.ensureConnection();
        return this.create(organizationData);
    }

    /**
     * Update an existing organization
     * @param organizationData - The organization data to update
     * @returns The updated organization
     */
    async updateOrganization(organizationData: OrganizationDTO): Promise<OrganizationDTO> {
        await this.ensureConnection();
        const { id, ...updateData } = organizationData;
        const updatedOrg = await this.update(id!, updateData);
        if (!updatedOrg) {
            throw new Error('Organization not found');
        }
        return updatedOrg;
    }

    async findVentlyOrganization(): Promise<OrganizationDTO | null> {
        await this.ensureConnection();
        const organization = await this.findFirstByCreatedDate();
        return organization;
    }
}

// Export a singleton instance
export const organizationRepository = new OrganizationRepository(); 