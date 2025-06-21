import { User, UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseRepository } from './base-repository';
import { UserDTO } from '@/dal/dto/user.dto';

export class UserRepository extends BaseRepository<UserDocument, UserDTO, typeof UserDocumentToUserDTO, typeof UserDTOToUserDocument> {
    constructor() {
        super(User, UserDocumentToUserDTO, UserDTOToUserDocument);
    }

    //READ OPERATIONS
    /**
     * Find a user by phone number
     * @param phoneNumber - The phone number of the user to find
     * @returns The user found
     */
    async findByPhoneNumber(phoneNumber: string): Promise<UserDTO[]> {
        await this.ensureConnection();
        return this.find({phone_number: phoneNumber});
    }

    async createUser(userData: Partial<UserDTO>): Promise<UserDTO> {
        await this.ensureConnection();
        return this.create(userData as UserDTO);
    }
}

// Export a singleton instance
export const userRepository = new UserRepository();