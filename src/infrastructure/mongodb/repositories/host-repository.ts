import { Host, HostDocument, UpdateHost } from '@/infrastructure/mongodb/models/host';
import { BaseRepository } from './base-repository';
import { CommunityDocument } from '@/infrastructure/mongodb/models/community';
import { communityRepository } from './community-repository';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class HostRepository extends BaseRepository<HostDocument, UpdateHost> {
    constructor() {
        super(Host);
    }

    //READ OPERATIONS
    /**
     * Find a user by phone number
     * @param phoneNumber - The phone number of the user to find
     * @returns The user found
     */
    async findByPhoneNumber(phoneNumber: string): Promise<HostDocument[]> {
        await this.ensureConnection();
        return this.find({phone_number: phoneNumber});
    }
    
    /**
     * Find all users in a community
     * @param communityId - The ID of the community to find users in
     * @returns The users found
     */
    async findByCommunity(communityId: string): Promise<HostDocument[]> {
        await this.ensureConnection();
        return this.find({communities: {$in: [communityId]}});
    }

    /**
     * Find all communities a user is an admin of
     * @param userId - The ID of the user to find communities for
     * @returns The communities found
     */
    async findCommunitiesByAdmin(hostId: string): Promise<CommunityDocument[]> {
        await this.ensureConnection();
        const host = await this.findById(toMongooseId(hostId));
        if (!host) {
            throw new Error('Host not found');
        }
        const communities = await communityRepository.findByIds(host.communities);
        return communities;
    }
}

// Export a singleton instance
export const hostRepository = new HostRepository();