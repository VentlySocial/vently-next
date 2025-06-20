import { Organization, OrganizationDocument, OrganizationDocumentToDTO } from '@/infrastructure/mongodb/models/organization';
import { organizationRepository, OrganizationRepository } from '../repositories/organization-repository';
import { BaseService, NotFoundError, ServiceError, ValidationError } from './base-service';
import { userRepository } from '../repositories/user-repository';
import { isValidCoordinate } from '@/lib/longitudeLatitude';
import { OrganizationDTO, UpdateOrganizationDTO } from '@/dal/dto/organization.dto';
import { UserDTO } from '@/dal/dto/user.dto';

export class OrganizationService extends BaseService<OrganizationDTO, UpdateOrganizationDTO, OrganizationDocument, typeof OrganizationDocumentToDTO, OrganizationRepository> {

    constructor() {
        super(Organization, organizationRepository, OrganizationDocumentToDTO);
        this.cleanCreate = async (organizations: OrganizationDTO[]): Promise<OrganizationDTO[]> => {
            //Validate all items first and collect all validation errors
            const errors: ValidationError[] = [];

            const cleanedOrganizations = organizations.map((organization, index) => {

                //Format organization Name
                organization.name = organization.name.trim();

                //Format organization Image URL
                organization.logo_url = organization.logo_url?.trim();

                //Make sure owners includes created_by_id
                if (!organization.owners.includes(organization.created_by_id)) {
                    organization.owners.push(organization.created_by_id);
                }
                organization.owners = Array.from(new Set(organization.owners));

                //Format organization Location
                if (organization.primary_location) {
                    organization.primary_location.name = organization.primary_location.name?.trim();
                    organization.primary_location.address = organization.primary_location.address?.trim();
                    organization.primary_location.city = organization.primary_location.city?.trim();
                    organization.primary_location.state = organization.primary_location.state?.trim();
                    organization.primary_location.zip_code = organization.primary_location.zip_code?.trim();
                    if (!isValidCoordinate(organization.primary_location.coordinates.latitude, organization.primary_location.coordinates.longitude)) {
                        errors.push(new ValidationError(`Organization at index ${index} has invalid coordinates`));
                    }
                } else {
                    errors.push(new ValidationError(`Organization at index ${index} is missing primary_location`));
                }

                return organization;
            });

            // Fix: Use Promise.all to properly await all async operations
            try {
                await Promise.all(cleanedOrganizations.map(async (organization, index) => {
                    try {
                        //should catch if an owner doesn't exist since we add the owner to the admins array
                        const missingIds = await userRepository.missingIds(organization.owners);
                        if (missingIds.length > 0) {
                            errors.push(new ValidationError(`Organization at index ${index} has owners with ids ${missingIds.join(', ')} which are not users`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate owners for organization ${organization.name}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                        }
                    }
                ));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate organizations: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate organizations: Unknown error'));
                }
            }

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedOrganizations;
        }

        this.cleanUpdate = async (items: UpdateOrganizationDTO[]): Promise<UpdateOrganizationDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedUpdateOrganizations = items.map(updateOrganization => {
                if (updateOrganization.name) {
                    updateOrganization.name = updateOrganization.name.trim();
                }
                if ('logo_url' in updateOrganization) {
                    updateOrganization.logo_url = updateOrganization.logo_url?.trim();
                }
                if (updateOrganization.primary_location) {
                    if (updateOrganization.primary_location.address) {
                        updateOrganization.primary_location.address = updateOrganization.primary_location.address.trim();
                    }
                    if (updateOrganization.primary_location.city) {
                        updateOrganization.primary_location.city = updateOrganization.primary_location.city.trim();
                    }
                    if (updateOrganization.primary_location.state) {
                        updateOrganization.primary_location.state = updateOrganization.primary_location.state.trim();
                    }
                    if (updateOrganization.primary_location.zip_code) {
                        updateOrganization.primary_location.zip_code = updateOrganization.primary_location.zip_code.trim();
                    }
                    if (updateOrganization.primary_location.coordinates) {
                        if (!isValidCoordinate(updateOrganization.primary_location.coordinates.latitude, updateOrganization.primary_location.coordinates.longitude)) {
                            errors.push(new ValidationError('Organization with id ' + updateOrganization.id + ' has invalid coordinates'));
                        }
                    }
                }
                if (updateOrganization.owners && updateOrganization.owners.length <= 0) {
                    errors.push(new ValidationError('Organization with id ' + updateOrganization.id + ' has no owners. Need to have the creator as an owner'));
                }
                return updateOrganization;
            });

            await Promise.all(cleanedUpdateOrganizations.map(async (updateOrganization) => {
                // Check if organization exists
                const currentOrganization = await organizationRepository.findById(updateOrganization.id);
                if (!currentOrganization) {
                    errors.push(new ValidationError('Organization with id ' + updateOrganization.id + ' does not exist'));
                    return;
                }

                // Check if all owners exist (if being updated)
                if (updateOrganization.owners) {
                    // Ensure creator is always included in owners
                    if (!updateOrganization.owners.includes(currentOrganization.created_by_id.toString())) {
                        updateOrganization.owners.push(currentOrganization.created_by_id.toString());
                    }
                    
                    // Validate all owner IDs exist
                    const missingIds = await userRepository.missingIds(updateOrganization.owners);
                    if (missingIds.length > 0) {
                        errors.push(new ValidationError('Organization with id ' + updateOrganization.id + ' has owners with ids ' + missingIds.join(', ') + ' which do not exist'));
                    }
                    updateOrganization.owners = Array.from(new Set(updateOrganization.owners));
                }
            }));

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedUpdateOrganizations;
        }
    }

    /**
     * Get organizations by name
     * @param name - The name of the organizations to get
     * @returns The organizations found
     */
    async getOrganizationsByName(name: string): Promise<OrganizationDTO[]> {
        const organizations = await organizationRepository.findByName({}, name);
        return organizations;
    }

    /**
     * Get organizations by creator
     * @param creatorId - The id of the creator to get organizations by
     * @returns The organizations found
     */
    async getOrganizationsByCreator(creatorId: string): Promise<OrganizationDTO[]> {
        const organizations = await organizationRepository.findByCreator(creatorId);
        return organizations;
    }
    

    /**
     * Get owners of an organization
     * @param organizationId - The id of the organization to get owners of
     * @returns The owners of the organization
     */
    async getOrganizationOwners(organizationId: string): Promise<UserDTO[]> {
        const ownerIds = await organizationRepository.getOwners(organizationId);
        if (!ownerIds) {
            throw new NotFoundError('Organization', organizationId);
        }
        
        const owners = await userRepository.findByIds(ownerIds);
        if (owners.length !== ownerIds.length) {
            const missingIds = ownerIds.filter(id => !owners.some(o => o.id === id));
            throw new ServiceError(`Could not find all owners for organization ${organizationId}. Missing: ${missingIds.join(', ')}`);
        }
        return owners;
    }

    async addUsersAsOwner(organizationId: string, userIds: string[]): Promise<{ organization: OrganizationDTO, users: UserDTO[] }> {
        const organization = await this.getItemById(organizationId);
        const users = await userRepository.findByIds(userIds);
        if(users.length !== userIds.length){
            const missingIds = userIds.filter(id => !users.some(u => u.id === id));
            throw new ServiceError(`Could not find all users. Missing: ${missingIds.join(', ')}`);
        }

        const newOwners = Array.from(new Set([...organization.owners, ...userIds]));
        const updatedOrganization = await this.updateItems([{ id: organizationId, owners: newOwners }]);

        return { organization: updatedOrganization[0], users };
    }

    async removeUsersAsOwner(organizationId: string, userIds: string[]): Promise<{ organization: OrganizationDTO, users: UserDTO[] }> {
        const organization = await this.getItemById(organizationId);
        const users = await userRepository.findByIds(userIds);
        if(users.length !== userIds.length){
            const missingIds = userIds.filter(id => !users.some(u => u.id === id));
            throw new ServiceError(`Could not find all users. Missing: ${missingIds.join(', ')}`);
        }

        const newOwners = organization.owners.filter(ownerId => !userIds.includes(ownerId));
        if (!newOwners.includes(organization.created_by_id)) {
            throw new ServiceError('Cannot remove the creator of the organization from the owners list.');
        }

        const updatedOrganization = await this.updateItems([{ id: organizationId, owners: newOwners }]);

        return { organization: updatedOrganization[0], users };
    }

    async getUserOrganizations(userId: string): Promise<OrganizationDTO[]> {
        const organizations = await userRepository.findOrganizationsByUser(userId);
        return organizations;
    }

    async deleteItem(id: string): Promise<OrganizationDTO> {
        const organization = await this.getItemById(id);

        const users = await userRepository.findByIds(organization.owners);
        const updates = users.map(user => ({
            id: user.id,
            organizations: user.organizations?.filter(org => org.organization_id !== id)
        }));

        for (const update of updates) {
            await userRepository.updateById(update.id, update);
        }

        return super.deleteItem(id);
    }
}

// Export a singleton instance
export const organizationService = new OrganizationService();