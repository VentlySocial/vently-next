import { HostRepository, hostRepository } from '@/infrastructure/mongodb/repositories/host-repository';
import { Host, HostDocument, UpdateHost } from '@/infrastructure/mongodb/models/host';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { communityService } from '../index';
import { CommunityDocument } from '@/infrastructure/mongodb/models/community';
import { communityRepository } from '@/infrastructure/mongodb/repositories/community-repository';

export class HostService extends BaseService<HostDocument, UpdateHost, HostRepository> {

    constructor() {
        super(Host, hostRepository);
        this.cleanCreate = async (createHosts: HostDocument[]): Promise<HostDocument[]> => {
            // Validate all createHosts first and collect all validation errors
            const errors: ValidationError[] = [];
            
            const cleanedHosts = createHosts.map((createHost, index) => {

                //Validate name
                createHost.name.first_name = createHost.name.first_name?.trim() || "";
                createHost.name.last_name = createHost.name.last_name?.trim() || "";

                //Validate phone number
                if (createHost.phone_number) {
                    try {
                        createHost.phone_number = normalizePhoneNumber(createHost.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                        errors.push(new ValidationError(`Host at index ${index} has an invalid phone number`));
                    } else {
                        throw error;
                        }
                    }
                } else {
                    errors.push(new ValidationError(`Host at index ${index} has no phone number`));
                }

                //Validate image url
                createHost.image_url = createHost.image_url?.trim() || null;


                return createHost;
            });

            // Validate existence of referenced mongoDB documents
            try {
                await Promise.all(cleanedHosts.map(async (host, index) => {
                    const missingCommunityIds = await communityRepository.missingIds(host.communities);
                    if (missingCommunityIds.length > 0) {
                        errors.push(new ValidationError(`Host at index ${index} has communities with ids ${missingCommunityIds.join(', ')} which do not exist`));
                    }
                }));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate communities: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate communities: Unknown error'));
                }
            }
            
            // If any validation errors occurred, throw a combined error
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            
            return cleanedHosts;
        }
        
        this.cleanUpdate = async (updateHosts: UpdateHost[]): Promise<UpdateHost[]> => {
            const errors: ValidationError[] = [];
            const cleanedUpdateHosts = updateHosts.map(updateHost => {
                // If we are updating the name, we want to validate it
                if (updateHost.name) {
                    if (updateHost.name.first_name) {
                        updateHost.name.first_name = updateHost.name.first_name.trim();
                    }
                    if (updateHost.name.last_name) {
                        updateHost.name.last_name = updateHost.name.last_name.trim();
                    }
                }

                // if (updateHost.status) {
                //     if (updateHost.status === HostStatus.INACTIVE) {
                //         updateHost.phone_number = null;
                //     } else if ('phone_number' in updateHost && updateHost.phone_number === null) {
                //         errors.push(new ValidationError(`UpdateHost with id ${updateHost._id} cannot be active without a phone number`));
                //     }
                // } else if ('phone_number' in updateHost && updateHost.phone_number === null) {
                //     errors.push(new ValidationError(`UpdateHost with id ${updateHost._id} cannot be active without a phone number`));
                // }

                

                // If we are updating the phone number, we want to validate it
                if (updateHost.phone_number) {
                    try {
                        updateHost.phone_number = normalizePhoneNumber(updateHost.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError(`UpdateHost with id ${updateHost._id} has an invalid phone number`));
                        } else {
                            throw error;
                        }
                    }
                }

                // If we are updating the image url, we want to validate it
                if ('image_url' in updateHost) {
                    updateHost.image_url = updateHost.image_url?.trim() || null;
                }

                return updateHost;
            });

            try {
                await Promise.all(cleanedUpdateHosts.map(async (host) => {
                    if (host.communities) {
                        try {
                            const missingCommunityIds = await communityRepository.missingIds(host.communities);
                            if (missingCommunityIds.length > 0) {
                                errors.push(new ValidationError(
                                    `Host with id ${host._id} has communities with ids ${missingCommunityIds.join(', ')} which do not exist`
                                ));
                            }
                        } catch (error) {
                            errors.push(new ValidationError(
                                `Failed to validate communities for host ${host._id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                            ));
                        }
                    }
                }));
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
            
            return cleanedUpdateHosts;
        }
    }

    /**
     * Get host by phone number
     * @param phoneNumber - The phone number of the host to get
     * @returns The host profile
     */
    public async getHostsByPhoneNumber(phoneNumber: string): Promise<HostDocument[]> {
        const hosts = await this.repository.findByPhoneNumber(normalizePhoneNumber(phoneNumber));
        return hosts;
    }
    
    /**
     * Add host to community    
     * @param hostIds - The ids of the hosts to add
     * @param communityId - The id of the community to add the hosts to
     * @returns The updated community and hosts
     * TODO: add call to community service to update community's admin lis or call this function in community service
     */
    async addHostsToCommunity(hostIds: string[], communityId: string): Promise<{community: CommunityDocument, hosts: HostDocument[]}> {
        const result = await communityService.addHostsAsAdmin(communityId, hostIds);
        return result;
    }

    /**
     * Remove hosts from community
     * @param hostIds - The ids of the hosts to remove
     * @param communityId - The id of the community to remove the hosts from
     * @returns The updated community and hosts
     */
    async removeHostsFromCommunity(hostIds: string[], communityId: string): Promise<{community: CommunityDocument, hosts: HostDocument[]}> {
        const result = await communityService.removeHostsAsAdmin(communityId, hostIds);
        return result;
    }

    // async setHostStatus(hostId: string, status: HostStatus): Promise<Host> {
    //     const updateHost: UpdateHost = {
    //         _id: toMongooseId(hostId),
    //         status: status
    //     }
    //     if (status === HostStatus.INACTIVE) {
    //         updateHost.phone_number = null;
    //     }
    //     const host = await this.updateItems([updateHost]);
    //     return host[0];
    // }

    /**
     * Delete a host
     * @param id - The id of the host to delete
     * @returns The deleted host
     */
    async deleteItem(id: string): Promise<HostDocument> {
        throw new ServiceError(`Hosts cannot be deleted. Change the status instead by the ${id}.`);
    }
        
}