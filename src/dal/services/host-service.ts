import { HostRepository, hostRepository } from '../repositories/host-repository';
import { Host, HostDocument } from '@/infrastructure/mongodb/models/host';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { communityService } from '../index';
import { communityRepository } from '../repositories/community-repository';
import { HostDTO, HostStatusDTO, UpdateHostDTO } from '../dto/host-dto';    
import { CommunityDTO } from '../dto/community-dto';
import { HostDocumentToDTO } from '@/infrastructure/mongodb/models/host';

export class HostService extends BaseService<HostDTO, UpdateHostDTO, HostDocument, (doc: HostDocument) => HostDTO, HostRepository> {

    constructor() {
        super(Host, hostRepository, HostDocumentToDTO);
        this.cleanCreate = async (createHosts: HostDTO[]): Promise<HostDTO[]> => {
            // Validate all createHosts first and collect all validation errors
            const errors: ValidationError[] = [];
            
            const cleanedHosts = createHosts.map((createHostDTO, index) => {

                //Validate name
                createHostDTO.name.first_name = createHostDTO.name.first_name?.trim() || "";
                createHostDTO.name.last_name = createHostDTO.name.last_name?.trim() || "";

                //Validate phone number
                if (createHostDTO.phone_number) {
                    try {
                        createHostDTO.phone_number = normalizePhoneNumber(createHostDTO.phone_number);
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
                createHostDTO.image_url = createHostDTO.image_url?.trim() || null;


                return createHostDTO;
            });

            // Validate existence of referenced mongoDB documents
            try {
                await Promise.all(cleanedHosts.map(async (hostDTO, index) => {
                    const missingCommunityIds = await communityRepository.missingIds(hostDTO.communities);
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
        
        this.cleanUpdate = async (updateHosts: UpdateHostDTO[]): Promise<UpdateHostDTO[]> => {
            const errors: ValidationError[] = [];
            const cleanedUpdateHosts = updateHosts.map(updateHostDTO => {
                // If we are updating the name, we want to validate it
                if (updateHostDTO.name) {
                    if (updateHostDTO.name.first_name) {
                        updateHostDTO.name.first_name = updateHostDTO.name.first_name.trim();
                    }
                    if (updateHostDTO.name.last_name) {
                        updateHostDTO.name.last_name = updateHostDTO.name.last_name.trim();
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
                if (updateHostDTO.phone_number) {
                    try {
                        updateHostDTO.phone_number = normalizePhoneNumber(updateHostDTO.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError(`UpdateHost with id ${updateHostDTO.id} has an invalid phone number`));
                        } else {
                            throw error;
                        }
                    }
                }

                // If we are updating the image url, we want to validate it
                if ('image_url' in updateHostDTO) {
                    updateHostDTO.image_url = updateHostDTO.image_url?.trim() || null;
                }

                return updateHostDTO;
            });

            try {
                await Promise.all(cleanedUpdateHosts.map(async (hostDTO) => {
                    if (hostDTO.communities) {
                        try {
                            const missingCommunityIds = await communityRepository.missingIds(hostDTO.communities);
                            if (missingCommunityIds.length > 0) {
                                errors.push(new ValidationError(
                                    `Host with id ${hostDTO.id} has communities with ids ${missingCommunityIds.join(', ')} which do not exist`
                                ));
                            }
                        } catch (error) {
                            errors.push(new ValidationError(
                                `Failed to validate communities for host ${hostDTO.id}: ${error instanceof Error ? error.message : 'Unknown error'}`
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
    public async getHostsByPhoneNumber(phoneNumber: string): Promise<HostDTO[]> {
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
    async addHostsToCommunity(hostIds: string[], communityId: string): Promise<{community: CommunityDTO, hosts: HostDTO[]}> {
        const result = await communityService.addHostsAsAdmin(communityId, hostIds);
        return result;
    }

    /**
     * Remove hosts from community
     * @param hostIds - The ids of the hosts to remove
     * @param communityId - The id of the community to remove the hosts from
     * @returns The updated community and hosts
     */
    async removeHostsFromCommunity(hostIds: string[], communityId: string): Promise<{community: CommunityDTO, hosts: HostDTO[]}> {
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
    async deleteItem(id: string): Promise<HostDTO> {
        throw new ServiceError(`Hosts cannot be deleted. Change the status instead by the ${id}.`);
    }

    async setHostStatus(id: string, status: HostStatusDTO): Promise<HostDTO> {
        const updateHost: UpdateHostDTO = {
            id: id,
            status: status as unknown as HostStatusDTO
        }
        const host = await this.updateItems([updateHost]);
        return host[0];
    }
        
}