import { User, UserDocument, UserDocumentToUserDTO, UserDTOToUserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseRepository } from './base-repository';
import { UserDTO, OrganizationRole, OrganizationMembership } from '@/dal/dto/user.dto';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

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

    /**
     * Add an organization to a user
     * @param userId - The ID of the user
     * @param organizationId - The ID of the organization to add
     * @param role - The role of the user in the organization
     */
    async addOrganization(userId: string, organizationId: string, role: OrganizationRole): Promise<void> {
        await this.ensureConnection();
        await User.updateOne(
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
        await User.updateOne(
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
        await User.updateOne(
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
        const user = await User.findById(toMongooseId(userId)).select('organizations');
        if (!user) {
            throw new Error('User not found');
        }
        return user.organizations.map(org => ({
            organization_id: org.organization_id.toString(),
            role: org.role
        }));
    }
}

// Export a singleton instance
export const userRepository = new UserRepository();