import { Host, HostDocument } from '@/infrastructure/mongodb/models/host';
import { BaseRepository } from './base-repository';
import { communityRepository } from './community-repository';
import { HostDTO, UpdateHostDTO } from '@/dal/dto/user.dto';
import { CommunityDTO } from '@/dal/dto/organization.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { HostDocumentToDTO } from '@/infrastructure/mongodb/models/host';

export class HostRepository extends BaseRepository<HostDocument, HostDTO, UpdateHostDTO, typeof HostDocumentToDTO> {
    constructor() {
        super(Host, HostDocumentToDTO);
    }

    //READ OPERATIONS
    /**
     * Find a user by phone number
     * @param phoneNumber - The phone number of the user to find
     * @returns The user found
     */
    async findByPhoneNumber(phoneNumber: string): Promise<HostDTO[]> {
        await this.ensureConnection();
        return this.find({phone_number: phoneNumber});
    }
    
    /**
     * Find all users in a community
     * @param communityId - The ID of the community to find users in
     * @returns The users found
     */
    async findByCommunity(communityId: string): Promise<HostDTO[]> {
        await this.ensureConnection();
        return this.find({communities: {$in: [toMongooseId(communityId)]}});
    }

    /**
     * Find all communities a user is an admin of
     * @param userId - The ID of the user to find communities for
     * @returns The communities found
     */
    async findCommunitiesByAdmin(hostId: string): Promise<CommunityDTO[]> {
        await this.ensureConnection();
        const host = await this.findById(hostId);
        if (!host) {
            throw new Error('Host not found');
        }
        const communities = await communityRepository.findByIds(host.communities);
        return communities;
    }
}

// Export a singleton instance
export const hostRepository = new HostRepository();