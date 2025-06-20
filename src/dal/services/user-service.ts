import { UserRepository, userRepository } from '../repositories/user-repository';
import { User, UserDocument, UserDocumentToUserDTO } from '@/infrastructure/mongodb/models/user';
import { BaseService, ServiceError, ValidationError } from '@/dal/services/base-service';
import { UserDTO, UpdateUserDTO } from '../dto/user.dto';

export class UserService extends BaseService<UserDTO, UpdateUserDTO, UserDocument, (doc: UserDocument) => UserDTO, UserRepository> {

    constructor() {
        super(User, userRepository, UserDocumentToUserDTO);

        this.cleanCreate = async (createUsers: UserDTO[]): Promise<UserDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedUsers = createUsers.map((createUser, index) => {
                // Data transformation (necessary)
                createUser.first_name = createUser.first_name?.trim() || "";
                createUser.last_name = createUser.last_name?.trim() || "";
                createUser.email = createUser.email?.trim().toLowerCase() || "";
                createUser.phone_number = createUser.phone_number?.trim() || "";
                createUser.organizations = createUser.organizations || [];

                // Business logic validations (necessary)
                if (!createUser.email) {
                    errors.push(new ValidationError(
                        `User at index ${index} must have a valid email address`
                    ));
                }

                if (!createUser.phone_number) {
                    errors.push(new ValidationError(
                        `User at index ${index} must have a valid phone number`
                    ));
                }

                if (createUser.organizations.length === 0) {
                    errors.push(new ValidationError(
                        `User at index ${index} must have at least one role`
                    ));
                }

                return createUser;
            });

            if (errors.length > 0) {
                throw new ServiceError('Validation failed');
            }

            return cleanedUsers;
        };

        this.cleanUpdate = async (updateUsers: UpdateUserDTO[]): Promise<UpdateUserDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedUsers = updateUsers.map((updateUser, index) => {
                // Data transformation (necessary)
                if (updateUser.first_name !== undefined) {
                    updateUser.first_name = updateUser.first_name?.trim() || "";
                }
                if (updateUser.last_name !== undefined) {
                    updateUser.last_name = updateUser.last_name?.trim() || "";
                }
                if (updateUser.email !== undefined) {
                    updateUser.email = updateUser.email?.trim().toLowerCase() || "";
                }
                if (updateUser.phone_number !== undefined) {
                    updateUser.phone_number = updateUser.phone_number?.trim() || "";
                }
                if (updateUser.organizations !== undefined) {
                    updateUser.organizations = updateUser.organizations || [];
                }

                // Business logic validations (necessary)
                if (updateUser.email !== undefined && !updateUser.email) {
                    errors.push(new ValidationError(
                        `User at index ${index} must have a valid email address`
                    ));
                }

                if (updateUser.phone_number !== undefined && !updateUser.phone_number) {
                    errors.push(new ValidationError(
                        `User at index ${index} must have a valid phone number`
                    ));
                }

                if (updateUser.organizations !== undefined && updateUser.organizations.length === 0) {
                    errors.push(new ValidationError(
                        `User at index ${index} must have at least one role`
                    ));
                }

                return updateUser;
            });

            if (errors.length > 0) {
                throw new ServiceError('Validation failed');
            }

            return cleanedUsers;
        };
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
}

// Export a singleton instance
export const userService = new UserService();
