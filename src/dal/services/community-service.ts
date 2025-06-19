import { Community, CommunityDocument } from '@/infrastructure/mongodb/models/community';
import { CommunityRepository, communityRepository } from '@/infrastructure/mongodb/repositories/community-repository';
import mongoose from 'mongoose';
import { BaseService, NotFoundError, ServiceError, ValidationError } from './base-service';
import { hostRepository } from '@/infrastructure/mongodb/repositories/host-repository';
import { HostDocument } from '@/infrastructure/mongodb/models/host';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';
import { isValidCoordinate } from '@/lib/longitudeLatitude';
import { CommunityDTO, UpdateCommunityDTO, CommunityDocumentToDTO } from '@/dal/dto/community-dto';
import { HostDTO, UpdateHostDTO } from '@/dal/dto/host-dto';

export class CommunityService extends BaseService<CommunityDTO, UpdateCommunityDTO, CommunityDocument, (doc: CommunityDocument) => CommunityDTO, CommunityRepository> {

    constructor() {
        super(Community, communityRepository, CommunityDocumentToDTO);
        this.cleanCreate = async (communities: CommunityDTO[]): Promise<CommunityDTO[]> => {
            //Validate all items first and collect all validation errors
            const errors: ValidationError[] = [];

            const cleanedCommunities = communities.map((community, index) => {

                //Format community Name
                community.name = community.name.trim();

                //Format community Image URL
                community.image_url = community.image_url?.trim() || null;

                //Make sure admins includes owner
                if (!community.admins.includes(community.owner)) {
                    community.admins.push(community.owner);
                }

                //Format community Location
                community.location.address = community.location.address.trim();
                community.location.city = community.location.city.trim();
                community.location.state = community.location.state.trim();
                community.location.zip_code = community.location.zip_code.trim();
                if (!isValidCoordinate(community.location.coordinates.latitude, community.location.coordinates.longitude)) {
                    errors.push(new ValidationError(`Community at index ${index} has invalid coordinates`));
                }

                //Format community Domain
                return community;
            });

            // Fix: Use Promise.all to properly await all async operations
            try {
                await Promise.all(cleanedCommunities.map(async (community, index) => {
                    try {
                        //should catch if an owner doesn't exist since we add the owner to the admins array
                        const missingIds = await hostRepository.missingIds(community.admins);
                        if (missingIds.length > 0) {
                            errors.push(new ValidationError(`Community at index ${index} has admins with ids ${missingIds.join(', ')} which are not hosts`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate admins for community ${community.id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                        }
                    }
                ));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate communities: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate communities: Unknown error'));
                }
            }

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedCommunities;
        }

        this.cleanUpdate = async (items: UpdateCommunityDTO[]): Promise<UpdateCommunityDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedUpdateCommunities = items.map(updateCommunity => {
                if (updateCommunity.name) {
                    updateCommunity.name = updateCommunity.name.trim();
                }
                if ('image_url' in updateCommunity) {
                    updateCommunity.image_url = updateCommunity.image_url?.trim() || null;
                }
                if (updateCommunity.location) {
                    if (updateCommunity.location.address) {
                        updateCommunity.location.address = updateCommunity.location.address.trim();
                    }
                    if (updateCommunity.location.city) {
                        updateCommunity.location.city = updateCommunity.location.city.trim();
                    }
                    if (updateCommunity.location.state) {
                        updateCommunity.location.state = updateCommunity.location.state.trim();
                    }
                    if (updateCommunity.location.zip_code) {
                        updateCommunity.location.zip_code = updateCommunity.location.zip_code.trim();
                    }
                    if (updateCommunity.location.coordinates) {
                        if (!isValidCoordinate(updateCommunity.location.coordinates.latitude, updateCommunity.location.coordinates.longitude)) {
                            errors.push(new ValidationError('Community with id ' + updateCommunity.id + ' has invalid coordinates'));
                        }
                    }
                }
                if (updateCommunity.admins && updateCommunity.admins.length <= 0) {
                    errors.push(new ValidationError('Community with id ' + updateCommunity.id + ' has no admins. Need to have the owner as an admin'));
                }
                return updateCommunity;
            });

            await Promise.all(cleanedUpdateCommunities.map(async (updateCommunity) => {
                // Check if community exists
                const currentCommunity = await communityRepository.findById(updateCommunity.id);
                if (!currentCommunity) {
                    errors.push(new ValidationError('Community with id ' + updateCommunity.id + ' does not exist'));
                    return;
                }

                // Check if new owner exists (if being updated)
                if (updateCommunity.owner) {
                    const missingIds = await hostRepository.missingIds([updateCommunity.owner]);
                    if (missingIds.length > 0) {
                        errors.push(new ValidationError('Community with id ' + updateCommunity.id + ' sets owner to a Host that does not exist'));
                    }
                }

                // Check if all admins exist (if being updated)
                if (updateCommunity.admins) {
                    // Ensure owner is always included in admins
                    if (updateCommunity.owner) {
                        if (!updateCommunity.admins.includes(updateCommunity.owner)) {
                            updateCommunity.admins.push(updateCommunity.owner);
                        }
                    } else if (!updateCommunity.admins.includes(currentCommunity.owner.toString())) {
                        updateCommunity.admins.push(currentCommunity.owner.toString());
                    }
                    
                    // Validate all admin IDs exist
                    const missingIds = await hostRepository.missingIds(updateCommunity.admins);
                    if (missingIds.length > 0) {
                        errors.push(new ValidationError('Community with id ' + updateCommunity.id + ' has admins with ids ' + missingIds.join(', ') + ' which do not exist'));
                    }
                    updateCommunity.admins = Array.from(new Set(updateCommunity.admins));
                }
            }));

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            // Update hosts' communities arrays based on admin changes
            await Promise.all(cleanedUpdateCommunities.map(async (updateCommunity) => {
                if (updateCommunity.admins) {
                    const currentCommunity = await communityRepository.findById(updateCommunity.id);
                    if (!currentCommunity) return; // Skip if community not found (shouldn't happen due to earlier validation)

                    // Find admins being removed (in old but not in new)
                    const removedAdmins = currentCommunity.admins.filter(
                        oldAdminId => !updateCommunity.admins!.includes(oldAdminId.toString())
                    );

                    // Find admins being added (in new but not in old)
                    const addedAdmins = updateCommunity.admins.filter(
                        newAdminId => !currentCommunity.admins.includes(newAdminId.toString())
                    );

                    // Update hosts' communities arrays
                    const updates = [];

                    // Remove community from removed admins
                    if (removedAdmins.length > 0) {
                        const removedHosts = await hostRepository.findByIds(removedAdmins.map(id => id.toString()));
                        updates.push(...removedHosts.map(host => ({
                            id: host.id,
                            communities: host.communities.filter(id => id.toString() !== updateCommunity.id)
                        })));
                    }

                    // Add community to new admins
                    if (addedAdmins.length > 0) {
                        const addedHosts = await hostRepository.findByIds(addedAdmins);
                        updates.push(...addedHosts.map(host => ({
                            id: host.id,
                            communities: Array.from(new Set([...host.communities, updateCommunity.id]))
                        })));
                    }

                    // Apply all updates
                    if (updates.length > 0) {
                        await hostRepository.updateManyById(updates);
                    }
                }
            }));

            return cleanedUpdateCommunities;
        }

        this.postCreate = async (communities: CommunityDTO[]): Promise<CommunityDTO[]> => {
            const updates: UpdateHostDTO[] = []
            for (const community of communities) {
                const communityAdmins = await this.getCommunityAdmins(community.id);
                updates.push(...communityAdmins.map(admin => {
                    return {
                        id: admin.id,
                        communities: Array.from(new Set([...admin.communities, community.id]))
                    };
                }));
            }
            try {
                await hostRepository.updateManyById(updates);
                return communities;
            } catch (error) {
                console.error(error);
                throw error;
            }
        }
    }

    /**
     * Get communities by name
     * @param name - The name of the communities to get
     * @returns The communities found
     */
    async getCommunitiesByName(name: string): Promise<CommunityDTO[]> {
        const communities = await communityRepository.findByName({}, name);
        return communities;
    }

    /**
     * Get communities by owner
     * @param ownerId - The id of the owner to get communities by
     * @returns The communities found
     */
    async getCommunitiesByOwner(ownerId: string): Promise<CommunityDTO[]> {
        const communities = await communityRepository.findByOwner(ownerId);
        return communities;
    }
    

    /**
     * Get admins of a community
     * @param communityId - The id of the community to get admins of
     * @returns The admins of the community
     */
    async getCommunityAdmins(communityId: string): Promise<HostDTO[]> {
        const adminIds = await communityRepository.getAdmins(communityId);
        if (!adminIds) {
            throw new NotFoundError('Community', communityId);
        }
        
        const admins = await hostRepository.findByIds(adminIds);
        const foundIds = new Set(admins.map(host => host.id));
        const missingIds = adminIds.filter(id => !foundIds.has(id.toString()));
        if (missingIds.length > 0) {
            throw new NotFoundError('Host', missingIds.join(', '));
        }

        return admins;
    }

    /**
     * Add a host to a community and make them an admin
     * @param communityId - The id of the community
     * @param hostIds - The ids of the hosts to add
     * @returns The updated community and hosts
     */
    async addHostsAsAdmin(communityId: string, hostIds: string[]): Promise<{ community: CommunityDTO, hosts: HostDTO[] }> {
        // Convert IDs once
        const errors: NotFoundError[] = [];

        const community = await communityRepository.findById(communityId);
        if (!community) {
            errors.push(new NotFoundError('Community', communityId));
        }
        const hosts = await hostRepository.findByIds(hostIds);
        const foundIds = new Set(hosts.map(host => host.id));
        const missingIds = hostIds.filter(id => !foundIds.has(id));
        if (missingIds.length > 0) {
            errors.push(new NotFoundError('Host', missingIds.join(', ')));
        }
        
        if (errors.length > 0) {
            const errorMessages = errors.map(e => e.message).join(';\n');
            throw new ValidationError(`Validation failed: ${errorMessages}`);
        } else {
            community!.admins.push(...hostIds);
            const updateData: UpdateCommunityDTO = {
                id: communityId,
                admins: Array.from(new Set(community!.admins))
            };
            await communityRepository.updateById(communityId, updateData);
            const updates = hosts.map(host => {      
                return {
                    id: host.id,  
                    communities: Array.from(new Set([...host.communities, communityId]))
                };
            });
            await hostRepository.updateManyById(updates);
        }
        return { community: community!, hosts: hosts };
    }

    /**
     * Remove an admin from a community
     * @param communityId - The id of the community to remove the admin from
     * @param adminId - The id of the admin to remove
     * @returns The community with the admin removed
     */
    async removeHostsAsAdmin(communityId: string, hostIds: string[]): Promise<{ community: CommunityDTO, hosts: HostDTO[] }> {
        // Convert IDs once

        //Check that community and hosts exists, will throw error if some aren't found
        const errors: NotFoundError[] = [];
        const community = await communityRepository.findById(communityId);
        if (!community) {
            errors.push(new NotFoundError('Community', communityId));
        }
        const hosts = await hostRepository.findByIds(hostIds);
        const foundIds = new Set(hosts.map(host => host.id));
        const missingIds = hostIds.filter(id => !foundIds.has(id));
        if (missingIds.length > 0) {
            errors.push(new NotFoundError('Host', missingIds.join(', ')));
        }

        if (errors.length > 0) {
            const errorMessages = errors.map(e => e.message).join('; ');
            throw new ValidationError(`Validation failed: ${errorMessages}`);
        } else {
            // Ensure owner is always included and convert to proper type
            const ownerArray = [community!.owner];
            community!.admins = Array.from(new Set([...ownerArray, ...community!.admins.filter(id => !foundIds.has(id))]));
            const updateData: UpdateCommunityDTO = {
                id: communityId,
                admins: community!.admins
            };
            await communityRepository.updateById(communityId, updateData);
            const updates = hosts.map(host => {      
                return {
                    id: host.id,  
                    communities: host.communities.filter(id => !foundIds.has(id))
                };
            });
            await hostRepository.updateManyById(updates);
        }
        return { community: community!, hosts: hosts };
    }



    /**
     * Get communities by host id
     * @param hostId - The id of the host to get communities by
     * @returns The communities found
     */
    async getHostCommunities(hostId: string): Promise<CommunityDTO[]> {
        const host = await hostRepository.findById(hostId);
        if (!host) {
            throw new NotFoundError('Host', hostId);
        }
        const communities = await communityRepository.find({ _id: { $in: host.communities } });
        return communities;
    }

    // /**
    //  * Set the status of a community
    //  * @param id - The id of the community to set the status of
    //  * @param status - The status to set the community to
    //  * @returns The updated community
    //  */
    // async setCommunityStatus(id: string, status: CommunityStatus): Promise<Community> {
    //     const updateCommunity: UpdateCommunity = {
    //         _id: toMongooseId(id),
    //         status: status
    //     }
    //     const community = await this.updateItems([updateCommunity]);
    //     return community[0];
    // }

    /**
     * Delete a community
     * @param id - The id of the community to delete
     * @returns The deleted community
     */
    async deleteItem(id: string): Promise<CommunityDTO> {
        throw new ServiceError(`Communities cannot be deleted. Change the status instead by the ${id}.`);
    }

}