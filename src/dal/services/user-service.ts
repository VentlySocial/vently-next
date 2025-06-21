import { UserRepository, userRepository } from '../repositories/user-repository';
import { User, UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { UserDTO } from '../dto/user.dto';

export class UserService extends BaseService<UserDTO, UserDocument, (doc: UserDocument) => UserDTO, typeof UserDTOToUserDocument, UserRepository> {

    constructor() {
        super(User, userRepository, UserDocumentToUserDTO, UserDTOToUserDocument);
    }

    /**
     * Find user by phone number
     * @param phoneNumber - The phone number to find the user by
     * @returns The user found or null
     */
    async getUserByPhoneNumber(phoneNumber: string): Promise<UserDTO | null> {
        try {
            const user = await this.repository.findByPhoneNumber(phoneNumber);
            return user && user.length > 0 ? user[0] : null;
        } catch {
            throw new ServiceError('Failed to get user by phone number');
        }
    }

    /**
     * Create a new user
     * @param userData - The user data to create
     * @returns The created user
     */
    async createUser(userData: Partial<UserDTO>): Promise<UserDTO> {
        try {
            const user = await this.repository.createUser(userData);
            return user;
        } catch {
            throw new ServiceError('Failed to create user');
        }
    }
}

// Export a singleton instance
export const userService = new UserService();
