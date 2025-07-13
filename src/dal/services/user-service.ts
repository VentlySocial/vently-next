import 'server-only'

import { User, UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { UserDTO, OrganizationRole, OrganizationMembership } from '../dto/user.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';

export class UserService extends BaseService<UserDTO, UserDocument, typeof UserDocumentToUserDTO, typeof UserDTOToUserDocument> {

    constructor() {
        super(User, UserDocumentToUserDTO, UserDTOToUserDocument);
    }

    /**
     * Find user by phone number
     * @param phoneNumber - The phone number to find the user by
     * @returns The user found or null
     */
    async getUserByPhoneNumber(phoneNumber: string): Promise<UserDTO | null> {
        try {
            const users = await this.find({ phone_number: phoneNumber });
            return users && users.length > 0 ? users[0] : null;
        } catch {
            throw new ServiceError('Failed to get user by phone number');
        }
    }

    /**
     * Get all users for a specific organization
     * @param organizationId - The ID of the organization
     * @returns Array of users in the organization
     */
    async getUsersByOrganization(organizationId: string): Promise<UserDTO[]> {
        try {
            const users = await this.find({ 'organization_memberships.organization_id': toMongooseId(organizationId) });
            return users;
        } catch (error) {
            console.error('Failed to get users by organization', error);
            throw new ServiceError('Failed to get users by organization');
        }
    }

    /**
     * Create a new user
     * @param userData - The user data to create
     * @returns The created user
     */
    async createUser(userData: UserDTO): Promise<UserDTO> {
        try {
            const user = await this.create(userData);
            return user;
        } catch (error) {
            console.error('Failed to create user', error);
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
            const user = await this.model.findByIdAndUpdate(
                toMongooseId(userId),
                { 
                    $push: { 
                        organization_memberships: {
                            organization_id: toMongooseId(organizationId),
                            role: role
                        }
                    } 
                },
                { new: true }
            );
            
            if (!user) {
                throw new ServiceError('User not found');
            }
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
            const user = await this.model.findOneAndUpdate(
                { 
                    _id: toMongooseId(userId),
                    'organization_memberships.organization_id': toMongooseId(organizationId)
                },
                { 
                    $set: { 'organization_memberships.$.role': role }
                },
                { new: true }
            );
            
            if (!user) {
                throw new ServiceError('User or organization not found');
            }
        } catch (error) {
            console.error('Failed to update organization role', error);
            if (error instanceof ServiceError) {
                throw error;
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
            const user = await this.model.findByIdAndUpdate(
                toMongooseId(userId),
                { 
                    $pull: { 
                        organization_memberships: { 
                            organization_id: toMongooseId(organizationId) 
                        } 
                    } 
                },
                { new: true }
            );
            
            if (!user) {
                throw new ServiceError('User not found');
            }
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
            const user = await this.findById(userId);
            if (!user) {
                throw new ServiceError('User not found');
            }
            return user.organizations || [];
        } catch (error) {
            console.error('Failed to get user organizations', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to get user organizations');
        }
    }

    /**
     * Get a user by ID
     * @param id - The ID of the user to find
     * @returns The found user or null if not found
     * @throws {ServiceError} If the operation fails
     */
    async getUserById(id: string): Promise<UserDTO | null> {
        try {
            return await this.findById(id);
        } catch (error) {
            console.error('Failed to get user by ID', error);
            throw new ServiceError('Failed to get user');
        }
    }

    /**
     * Update a user
     * @param id - The ID of the user to update
     * @param userData - The user data to update
     * @returns The updated user
     * @throws {ServiceError} If the user is not found or update fails
     */
    async updateUser(id: string, userData: UserDTO): Promise<UserDTO> {
        try {
            const updatedUser = await this.update(id, userData);
            if (!updatedUser) {
                throw new ServiceError('User not found');
            }
            return updatedUser;
        } catch (error) {
            console.error('Failed to update user', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to update user');
        }
    }

    /**
     * Change a user's phone number
     * @param id - The ID of the user
     * @param newPhoneNumber - The new phone number
     * @returns The updated user
     * @throws {ServiceError} If the user is not found or update fails
     */
    async changePhoneNumber(id: string, newPhoneNumber: string): Promise<UserDTO> {
        try {
            // Check if the new phone number is already in use
            const existingUsers = await this.find({ phone_number: newPhoneNumber });
            if (existingUsers && existingUsers.length > 0 && existingUsers[0].id !== id) {
                throw new ServiceError('Phone number already in use');
            }
            
            const user = await this.model.findByIdAndUpdate(
                toMongooseId(id),
                { phone_number: newPhoneNumber },
                { new: true }
            );
            
            if (!user) {
                throw new ServiceError('User not found');
            }
            
            return this.toDTO(user);
        } catch (error) {
            console.error('Failed to change phone number', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to change phone number');
        }
    }
}

// Export a singleton instance
export const userService = new UserService();
