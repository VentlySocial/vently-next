import { UserRepository, userRepository } from '../repositories/user-repository';
import { User, UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { UserDTO, OrganizationRole, OrganizationMembership } from '../dto/user.dto';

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

    /**
     * Add an organization to a user
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization to add
     * @param role - The role of the user in the organization
     * @throws {ServiceError} If the operation fails
     */
    async addOrganization(userId: string, organizationId: string, role: OrganizationRole): Promise<void> {
        try {
            await this.repository.addOrganization(userId, organizationId, role);
        } catch (error) {
            console.error('Failed to add organization to user', error);
            throw new ServiceError('Failed to add organization to user');
        }
    }

    /**
     * Update a user's organization role
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization
     * @param role - The new role for the user in the organization
     * @throws {ServiceError} If the operation fails or user/organization not found
     */
    async updateOrganizationRole(userId: string, organizationId: string, role: OrganizationRole): Promise<void> {
        try {
            await this.repository.updateOrganizationRole(userId, organizationId, role);
        } catch (error) {
            console.error('Failed to update organization role', error);
            if (error instanceof Error && error.message.includes('not found')) {
                throw new ServiceError(error.message);
            }
            throw new ServiceError('Failed to update organization role');
        }
    }

    /**
     * Remove an organization from a user
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization to remove
     * @throws {ServiceError} If the operation fails
     */
    async removeOrganization(userId: string, organizationId: string): Promise<void> {
        try {
            await this.repository.removeOrganization(userId, organizationId);
        } catch (error) {
            console.error('Failed to remove organization from user', error);
            throw new ServiceError('Failed to remove organization from user');
        }
    }

    /**
     * Get all organizations for a user
     * @param userId - The ID of the user
     * @returns Array of organization memberships
     * @throws {ServiceError} If the user is not found or operation fails
     */
    async getUserOrganizations(userId: string): Promise<OrganizationMembership[]> {
        try {
            return await this.repository.getUserOrganizations(userId);
        } catch (error) {
            console.error('Failed to get user organizations', error);
            if (error instanceof Error && error.message === 'User not found') {
                throw new ServiceError('User not found');
            }
            throw new ServiceError('Failed to get user organizations');
        }
    }
}

// Export a singleton instance
export const userService = new UserService();
