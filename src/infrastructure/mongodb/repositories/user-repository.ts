import mongoose from 'mongoose';
import { User, UserDocument, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { BaseRepository } from './base-repository';

export class UserRepository extends BaseRepository<UserDocument, UpdateUser> {
    constructor() {
        super(User);
    }

    //READ OPERATIONS
    /**
     * Find users by phone number
     * @param phoneNumber - The phone number to find users by        
     * @returns The user found
     */
    async findByPhoneNumber(communityId: mongoose.Types.ObjectId, phoneNumber: string): Promise<UserDocument[]> {
        await this.ensureConnection();
        return this.find({ community_id: communityId, phone_number: phoneNumber });
    }

    /**
     * Find users by community
     * @param communityIds - The IDs of the communities to search for
     * @param sorted - Whether to sort the results by last_active
     * @returns The users found
     */
    async findByCommunity(communityIds: mongoose.Types.ObjectId[], sorted: boolean = false): Promise<UserDocument[]> {
        await this.ensureConnection();
        const query = { community_id: { $in: communityIds } };
        const options = sorted ? { sort: { last_active: -1 } } : {};
        return this.find(query, options);
    }
}

// Export a singleton instance
export const userRepository = new UserRepository(); 