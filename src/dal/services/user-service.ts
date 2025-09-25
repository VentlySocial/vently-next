import 'server-only'

import { User, UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { UserDTO, OrganizationRole, OrganizationMembership, UserStatus } from '../dto/user.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { ProfileVisibility } from '../dto/user.dto';
import { AddContactRequest } from '../dto/mobile-api/requests/contact.request';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { PhysicalLocation } from '../dto/physical-location.dto';

export class UserService extends BaseService<UserDTO, UserDocument, typeof UserDocumentToUserDTO, typeof UserDTOToUserDocument> {

    constructor() {
        super(User, UserDocumentToUserDTO, UserDTOToUserDocument);
    }

    async getPublicActivePeople(): Promise<UserDTO[]> {
        const users = await this.find({ has_logged_in: true, status: UserStatus.ACTIVE, profile_visibility: ProfileVisibility.PUBLIC });
        return users;
    }

    async getPublicPeopleNearby(location: PhysicalLocation): Promise<UserDTO[]> {
    // Get all users first, then filter by distance
    const allUsers = await this.find({ 
        has_logged_in: true, 
        status: UserStatus.ACTIVE, 
        notify_of_nearby_plans: true,
        last_location: { $exists: true, $ne: null }
    });
    console.log(location);
    
    return allUsers;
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
            const users = await this.find({ 'organizations.organization_id': toMongooseId(organizationId) });
            return users;
        } catch (error) {
            console.error('Failed to get users by organization', error);
            throw new ServiceError('Failed to get users by organization');
        }
    }

    /**
     * Get the name and photo for a user
     * @param userId - The ID of the user
     * @returns The name and photo for the user
     */
    async getNameAndPhotoForUser(userId: string): Promise<{ name: string, photo: string }> {
        const user = await this.findById(userId);
        return { name: user?.first_name + ' ' + user?.last_name || '', photo: user?.profile_photo_id || '' };
    }

    /**
     * Create a new user
     * @param userData - The user data to create
     * @returns The created user
     */
    async createUser(userData: UserDTO): Promise<UserDTO> {
        try {
            console.log('Creating user', userData);
            const user = await this.create(userData);
            return user;
        } catch (error) {
            console.error('Failed to create user', error);
            throw new ServiceError('Failed to create user');
        }
 
    }

    async markUserAsLoggedIn(userId: string): Promise<void> {
        try {
            await this.update(userId, { has_logged_in: true });
        } catch (error) {
            console.error('Failed to mark user as logged in', error);
            throw new ServiceError('Failed to mark user as logged in');
        }
    }

    async createUserFromContactListEntry(contact: AddContactRequest): Promise<UserDTO> {
    
        // Parse first and last name from the name field
        const nameParts = contact.name.trim().split(' ');
        const firstName = nameParts[0] || 'Unnamed';
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

        // Truncate names if they're too long
        const truncatedFirstName = firstName.length > 20 ? firstName.substring(0, 20) : firstName;
        const truncatedLastName = lastName.length > 20 ? lastName.substring(0, 20) : lastName;

        const user = {
            phone_number: normalizePhoneNumber(contact.phone_number),
            first_name: truncatedFirstName,
            last_name: truncatedLastName,
            date_created: new Date(),
            profile_photo_id: contact.photo_id,
            status: UserStatus.ACTIVE,
            profile_visibility: ProfileVisibility.PRIVATE,
            has_logged_in: false,
            notify_of_nearby_plans: true
        };

        return await this.createUser(user);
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
                        organizations: {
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
                    'organizations.organization_id': toMongooseId(organizationId)
                },
                { 
                    $set: { 'organizations.$.role': role }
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
                        organizations: { 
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
    async updateUser(id: string, userData: Partial<UserDTO>): Promise<UserDTO> {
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

    async blockUser(userId: string, targetUserId: string): Promise<UserDTO | null> {
        try {
            const user = await this.model.findByIdAndUpdate(
                toMongooseId(userId),
                { $addToSet: { blocked_user_ids: targetUserId } },
                { new: true }
            );
            return user ? this.toDTO(user) : null;
        } catch (error) {
            console.error('Failed to block user', error);
            throw new ServiceError('Failed to block user');
        }
    }

    async unblockUser(userId: string, targetUserId: string): Promise<UserDTO | null> {
        try {
            const user = await this.model.findByIdAndUpdate(
                toMongooseId(userId),
                { $pull: { blocked_user_ids: targetUserId } },
                { new: true }
            );
            return user ? this.toDTO(user) : null;
        } catch (error) {
            console.error('Failed to unblock user', error);
            throw new ServiceError('Failed to unblock user');
        }
    }
}

// Export a singleton instance
export const userService = new UserService();
