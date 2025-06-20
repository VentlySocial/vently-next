import { User, UserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseRepository } from './base-repository';
import { UserDTO, UpdateUserDTO } from '@/dal/dto/attendee.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { UserDocumentToDTO } from '@/infrastructure/mongodb/models/user';

export class UserRepository extends BaseRepository<UserDocument, UserDTO, UpdateUserDTO, typeof UserDocumentToDTO> {
    constructor() {
        super(User, UserDocumentToDTO);
    }

    //READ OPERATIONS
    /**
     * Find users by phone number
     * @param phoneNumber - The phone number to find users by        
     * @returns The user found
     */
    async findByPhoneNumber(communityId: string, phoneNumber: string): Promise<UserDTO[]> {
        await this.ensureConnection();
        return this.find({ community_id: toMongooseId(communityId), phone_number: phoneNumber });
    }

    /**
     * Find users by community
     * @param communityIds - The IDs of the communities to search for
     * @param sorted - Whether to sort the results by last_active
     * @returns The users found
     */
    async findByCommunity(communityIds: string[], sorted: boolean = false): Promise<UserDTO[]> {
        await this.ensureConnection();
        const query = { community_id: { $in: communityIds.map(id => toMongooseId(id)) } };
        const options = sorted ? { sort: { last_active: -1 } } : {};
        return this.find(query, options);
    }
}

// Export a singleton instance
export const userRepository = new UserRepository(); 