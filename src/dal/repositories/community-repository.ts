import { Community, CommunityDocument } from '@/infrastructure/mongodb/models/community';
import { BaseRepository } from './base-repository';
import { CommunityDTO, UpdateCommunityDTO } from '@/dal/dto/organization.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { CommunityDocumentToDTO } from '@/infrastructure/mongodb/models/community';


export class CommunityRepository extends BaseRepository<CommunityDocument, CommunityDTO, UpdateCommunityDTO, typeof CommunityDocumentToDTO> {
    constructor() {
        super(Community, CommunityDocumentToDTO);
    }

    /**
     * Find communities by creator
     * @param ownerId - The ID of the creator to find communities by
     * @returns The communities found
     */
    async findByOwner(ownerId: string): Promise<CommunityDTO[]> {
        await this.ensureConnection();
        return this.find({ owner: toMongooseId(ownerId) });
    }

    /**
     * Find admins of a community
     * @param communityId - The ID of the community to find admins of
     * @returns The admins of the community
     */
    async getAdmins(communityId: string): Promise<string[] | null> {
        await this.ensureConnection();
        const community = await this.findById(communityId);
        if (!community) return null;
        return community.admins;
    }

}

// Export a singleton instance
export const communityRepository = new CommunityRepository(); 