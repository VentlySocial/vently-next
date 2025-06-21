import { Organization, OrganizationDocument, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument } from '@/infrastructure/mongodb/models/organization';
import { BaseRepository } from './base-repository';
import { OrganizationDTO } from '@/dal/dto/organization.dto';


export class OrganizationRepository extends BaseRepository<OrganizationDocument, OrganizationDTO, typeof OrganizationDocumentToDTO, typeof OrganizationDTOToOrganizationDocument> {
    constructor() {
        super(Organization, OrganizationDocumentToDTO, OrganizationDTOToOrganizationDocument);
    }

    /**
     * Create a new organization
     * @param organizationData - The organization data to create
     * @returns The created organization
     */
    async createOrganization(organizationData: Partial<OrganizationDTO>): Promise<OrganizationDTO> {
        await this.ensureConnection();
        return this.create(organizationData as OrganizationDTO);
    }


}

// Export a singleton instance
export const organizationRepository = new OrganizationRepository(); 