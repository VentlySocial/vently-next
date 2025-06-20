import { Organization, OrganizationDocument, OrganizationDocumentToDTO } from '@/infrastructure/mongodb/models/organization';
import { BaseRepository } from './base-repository';
import { OrganizationDTO, UpdateOrganizationDTO } from '@/dal/dto/organization.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';


export class OrganizationRepository extends BaseRepository<OrganizationDocument, OrganizationDTO, UpdateOrganizationDTO, typeof OrganizationDocumentToDTO> {
    constructor() {
        super(Organization, OrganizationDocumentToDTO);
    }

    /**
     * Find organizations by creator
     * @param creatorId - The ID of the creator to find organizations by
     * @returns The organizations found
     */
    async findByCreator(creatorId: string): Promise<OrganizationDTO[]> {
        await this.ensureConnection();
        return this.find({ created_by_id: toMongooseId(creatorId) });
    }

    /**
     * Find owners of a organization
     * @param organizationId - The ID of the organization to find owners of
     * @returns The owners of the organization
     */
    async getOwners(organizationId: string): Promise<string[] | null> {
        await this.ensureConnection();
        const organization = await this.findById(organizationId);
        if (!organization) return null;
        return organization.owners;
    }

}

// Export a singleton instance
export const organizationRepository = new OrganizationRepository(); 