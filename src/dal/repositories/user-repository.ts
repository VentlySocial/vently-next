import { UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseRepository } from './base-repository';
import { UserDTO, OrganizationRole, OrganizationMembership } from '@/dal/dto/user.dto';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class UserRepository extends BaseRepository<UserDocument, UserDTO, typeof UserDocumentToUserDTO, typeof UserDTOToUserDocument> {
    constructor() {
        super("User", UserDocumentToUserDTO, UserDTOToUserDocument);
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

    async createUser(userData: UserDTO): Promise<UserDTO> {
        await this.ensureConnection();
        const user = await this.create(userData);
        return user;
    }

    async findByOrganization(organizationId: string): Promise<UserDTO[]> {
        await this.ensureConnection();
        return this.find({"organizations.organization_id": toMongooseId(organizationId)});
    }

    /**
     * Add an organization to a user
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization to add
     * @param role - The role of the user in the organization
     */
    async addOrganization(userId: string, organizationId: string, role: OrganizationRole): Promise<void> {
        await this.ensureConnection();
        await this.model.updateOne(
            { _id: toMongooseId(userId) },
            { 
                $addToSet: { 
                    organizations: { 
                        organization_id: toMongooseId(organizationId),
                        role
                    } 
                } 
            }
        );
    }

    /**
     * Update a user's organization membership
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization to update
     * @param role - The new role for the user in the organization
     */
    async updateOrganizationRole(userId: string, organizationId: string, role: OrganizationRole): Promise<void> {
        await this.ensureConnection();
        await this.model.updateOne(
            { 
                _id: toMongooseId(userId),
                'organizations.organization_id': toMongooseId(organizationId)
            },
            { 
                $set: { 'organizations.$.role': role } 
            }
        );
    }

    /**
     * Remove an organization from a user
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization to remove
     */
    async removeOrganization(userId: string, organizationId: string): Promise<void> {
        await this.ensureConnection();
        await this.model.updateOne(
            { _id: toMongooseId(userId) },
            { 
                $pull: { 
                    organizations: { 
                        organization_id: toMongooseId(organizationId)
                    } 
                } 
            }
        );
    }

    /**
     * Get all organizations for a user
     * @param userId - The ID of the user
     * @returns Array of organization memberships
     */
    async getUserOrganizations(userId: string): Promise<OrganizationMembership[]> {
        await this.ensureConnection();
        const user = await this.model.findById(toMongooseId(userId)).select('organizations');
        if (!user) {
            throw new Error('User not found');
        }
        return user.organizations.map(org => ({
            organization_id: org.organization_id.toString(),
            role: org.role
        }));
    }

    /**
     * Get a user by ID
     * @param id - The ID of the user to find
     * @returns The found user or null if not found
     */
    async getUserById(id: string): Promise<UserDTO | null> {
        await this.ensureConnection();
        const user = await this.model.findById(toMongooseId(id));
        return user ? UserDocumentToUserDTO(user) : null;
    }

    /**
     * Update a user
     * @param id - The ID of the user to update
     * @param userData - The user data to update
     * @returns The updated user
     */
    async updateUser(id: string, userData: UserDTO): Promise<UserDTO> {
        await this.ensureConnection();
        const updatedUser = await this.model.findByIdAndUpdate(
            toMongooseId(id),
            { $set: userData },
            { new: true }
        );
        if (!updatedUser) {
            throw new Error('User not found');
        }
        return UserDocumentToUserDTO(updatedUser);
    }

    /**
     * Change a user's phone number
     * @param id - The ID of the user
     * @param newPhoneNumber - The new phone number
     * @returns The updated user
     */
    async changePhoneNumber(id: string, newPhoneNumber: string): Promise<UserDTO> {
        await this.ensureConnection();
        const updatedUser = await this.model.findByIdAndUpdate(
            toMongooseId(id),
            { $set: { phone_number: newPhoneNumber } },
            { new: true }
        );
        if (!updatedUser) {
            throw new Error('User not found');
        }
        return UserDocumentToUserDTO(updatedUser);
    }
}

// Export a singleton instance
export const userRepository = new UserRepository();