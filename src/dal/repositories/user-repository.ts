import { User, UserDocument, UserDocumentToUserDTO } from '@/infrastructure/mongodb/models/user';
import { BaseRepository } from './base-repository';
import { organizationRepository } from './organization-repository';
import { UserDTO, UpdateUserDTO } from '@/dal/dto/user.dto';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';

export class UserRepository extends BaseRepository<UserDocument, UserDTO, UpdateUserDTO, typeof UserDocumentToUserDTO> {
    constructor() {
        super(User, UserDocumentToUserDTO);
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
    
    /**
     * Find all users in an organization
     * @param organizationId - The ID of the organization to find users in
     * @returns The users found
     */
    async findByOrganization(organizationId: string): Promise<UserDTO[]> {
        await this.ensureConnection();
        return this.find({'organizations.organization_id': toMongooseId(organizationId)});
    }

    /**
     * Find all organizations a user is a member of
     * @param userId - The ID of the user to find organizations for
     * @returns The organizations found
     */
    async findOrganizationsByUser(userId: string): Promise<OrganizationDTO[]> {
        await this.ensureConnection();
        const user = await this.findById(userId);
        if (!user || !user.organizations) {
            throw new Error('User not found or has no organizations');
        }
        const organizationIds = user.organizations.map(org => org.organization_id);
        const organizations = await organizationRepository.findByIds(organizationIds);
        return organizations;
    }
}

// Export a singleton instance
export const userRepository = new UserRepository();