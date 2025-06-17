import { UserRepository, userRepository } from '@/infrastructure/mongodb/repositories/user-repository';
import mongoose from 'mongoose';
import { User, UserStatus, UpdateUser, UserDocument } from '@/infrastructure/mongodb/models/user';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { communityRepository } from '@/infrastructure/mongodb/repositories/community-repository';
import { ticketSaleRepository } from '@/infrastructure/mongodb/repositories/ticket-sale-repository';

export class UserService extends BaseService<UserDocument, UpdateUser, UserRepository> {

    constructor() {
        super(User, userRepository);
        this.cleanCreate = async (createUsers: UserDocument[]): Promise<UserDocument[]> => {

            const errors: ValidationError[] = [];
            
            const cleanedUsers = createUsers.map((createUser, index) => {

                //Validate name
                createUser.name.first_name = createUser.name.first_name?.trim() || "";
                createUser.name.last_name = createUser.name.last_name?.trim() || "";

                //Validate phone number
                if (!createUser.phone_number) {
                    errors.push(new ValidationError(`User at index ${index} has no phone number`));
                } else {
                    try {
                        createUser.phone_number = normalizePhoneNumber(createUser.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError(`User at index ${index} has an invalid phone number`));
                        } else {
                            throw error;
                        }
                    }
                }

                //Validate image url
                createUser.image_url = createUser.image_url?.trim() || null;

                //Validate is assigned
                if (!createUser.community_id) {
                    errors.push(new ValidationError(`User at index ${index} has no associated community id`));
                }

                //Validate status
                if (!createUser.status) {
                    errors.push(new ValidationError(`User at index ${index} has no status`));
                } else {
                    if (!Object.values(UserStatus).includes(createUser.status)) {
                        errors.push(new ValidationError(`User at index ${index} has an invalid status`));
                    }
                }
                return createUser;
            });

            // Validate existence of referenced mongoDB documents
            try {
                await Promise.all(cleanedUsers.map(async (cleanCreateUser, index) => {
                    //Check if the input mongoose.Types.ObjectId exists in the database
                    try {
                    const missingCommunityIds = await communityRepository.missingIds([cleanCreateUser.community_id]);
                    if (missingCommunityIds.length > 0) {
                        errors.push(new ValidationError(`User at index ${index} has an invalid community ids of ${missingCommunityIds.join(', ')}`));
                    }
                } catch (error) {
                    errors.push(new ValidationError(`Failed to validate communities for user ${cleanCreateUser._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                }
                if (cleanCreateUser.purchases) {
                    try {
                        const missingSalesIds = await ticketSaleRepository.missingIds(cleanCreateUser.purchases);
                        if (missingSalesIds.length > 0) {
                            errors.push(new ValidationError(`User at index ${index} has an invalid sales ids of ${missingSalesIds.join(', ')}`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate sales for user ${cleanCreateUser._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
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
            
            return cleanedUsers;
        }

        this.cleanUpdate = async (updateUsers: UpdateUser[]): Promise<UpdateUser[]> => {    
            const errors: ValidationError[] = [];
            const cleanedUpdateUsers = updateUsers.map(updateUser => {
                if (updateUser.phone_number) {
                    try {
                        updateUser.phone_number = normalizePhoneNumber(updateUser.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError('UpdateUser with id ' + updateUser._id + ' has an invalid phone number'));
                        } else {
                            throw error;
                        }
                    }
                }
                if (updateUser.name) {
                    if (updateUser.name.first_name) {
                        updateUser.name.first_name = updateUser.name.first_name.trim();
                    }
                    if (updateUser.name.last_name) {
                        updateUser.name.last_name = updateUser.name.last_name.trim();
                    }
                }
                if ('image_url' in updateUser) {
                    updateUser.image_url = updateUser.image_url?.trim() || null;
                }
                // if (updateUser.status) {
                //     if (!Object.values(UserStatus).includes(updateUser.status)) {
                //         errors.push(new ValidationError('User with id ' + updateUser._id + ' has an invalid status'));
                //     }
                // }
                return updateUser;
            });

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return Promise.resolve(cleanedUpdateUsers);
        }
    }
    
    /**
     * Get user by name
     * @param name - The name of the user to get
     * @returns The user
     */
    async getUsersByName(communityId: string, name: string): Promise<UserDocument[]> {
        const users = await this.repository.findByName({_id: new mongoose.Types.ObjectId(communityId)}, name);
        return users;
    }

    /**
     * Get user by phone number
     * @param phoneNumber - The phone number of the user to get
     * @returns The user profile
     */
    public async getUsersByPhoneNumber(communityId: string, phoneNumber: string): Promise<UserDocument[]> {
        const users = await this.repository.findByPhoneNumber(new mongoose.Types.ObjectId(communityId), normalizePhoneNumber(phoneNumber));
        return users;
    }

    /**
     * Get users by community
     * @param communityIds - The IDs of the communities to get users from
     * @returns The users found
     */
    async getUsersByCommunity(communityIds: string[]): Promise<UserDocument[]> {
        const users = await userRepository.findByCommunity(communityIds.map(id => new mongoose.Types.ObjectId(id)));
        return users;
    }

    /**
     * Add a purchase to a user
     * @param userId - The ID of the user to update
     * @param purchaseId - The ID of the purchase to add
     * @returns The updated user
     */
    async addPurchase(userId: string, purchaseIds: string[]): Promise<UserDocument> {
        const user = await userRepository.findById(new mongoose.Types.ObjectId(userId));
        if (!user) {
            throw new Error('User not found');
        }
        user.purchases.push(...purchaseIds.map(id => new mongoose.Types.ObjectId(id)));
        await user.save();
        return user;
    }

    /**
     * Update the last active date of a user
     * @param userId - The ID of the user to update
     * @returns The updated user
     */
    async updateLastActive(userId: string): Promise<UserDocument> {
        const user = await userRepository.findById(new mongoose.Types.ObjectId(userId));
        if (!user) {
            throw new Error('User not found');
        }
        user.last_active = new Date();
        await user.save();
        return user;
    }

    // /**
    //  * Set the status of a user
    //  * @param id - The id of the user to set the status of
    //  * @param status - The status to set the user to
    //  * @returns The updated user
    //  */
    // async setUserStatus(id: string, status: UserStatus): Promise<User> {
    //     const updateUser: UpdateUser = {
    //         _id: toMongooseId(id),
    //         status: status
    //     }
    //     const user
    // }

    /**
     * Delete a user
     * @param id - The id of the user to delete
     * @returns The deleted user
     */
    async deleteItem(id: string): Promise<UserDocument> {
        throw new ServiceError(`Users cannot be deleted. Change the status instead by the ${id}.`);
    }
}