import 'server-only'

import { MobileGroupDocument, MobileGroupDocumentToDTO, MobileGroupDTOToDocument, MobileGroupModel } from '@/infrastructure/mongodb/models/mobile/group';
import { BaseService, ServiceError, NotFoundError } from '@/dal/services/base-service';
import { MobileGroupDTO } from '../../dto/mobile-group.dto';
import { MobileGroupMemberRole } from '@/dal/dto/mobile-common.dto';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class GroupService extends BaseService<MobileGroupDTO, MobileGroupDocument, typeof MobileGroupDocumentToDTO, typeof MobileGroupDTOToDocument> {

    constructor() {
        super(MobileGroupModel, MobileGroupDocumentToDTO, MobileGroupDTOToDocument);
    }


    async getGroupByInviteCode(inviteCode: string): Promise<MobileGroupDTO | null> {
        try {
            return await this.findOne({ invite_code: inviteCode });
        } catch (error) {
            console.error('Failed to get group by invite code', error);
            throw new ServiceError('Failed to get group by invite code');
        }
    }

    async getInviteCode() : Promise<string> {
        let existing = true
        let code = ''
        while (existing) {
            code = Math.random().toString(36).substring(2, 7);
            existing = (await this.find({ invite_code: code })).length > 0;
        }
        return code;
    }

    /**
     * Create a new group
     * @param groupData - The group data to create
     * @returns The created group
     */
    async createGroup(groupData: MobileGroupDTO): Promise<MobileGroupDTO> {
        try {
            return await this.create(groupData);
        } catch (error) {
            console.error('Failed to create group', error);
            throw new ServiceError('Failed to create group');
        }
    }

    /**
     * Get a group by its ID
     * @param groupId - The ID of the group to retrieve
     * @returns The group if found, null otherwise
     */
    async getGroupById(groupId: string): Promise<MobileGroupDTO | null> {
        try {
            return await this.findById(groupId);
        } catch (error) {
            console.error('Failed to get group by ID', error);
            throw new ServiceError('Failed to get group by ID');
        }
    }

    /**
     * Get groups by creator ID
     * @param creatorId - The ID of the creator
     * @returns Array of groups created by the user
     */
    async getActiveGroupsByCreatorId(creatorId: string): Promise<MobileGroupDTO[]> {
        try {
            return await this.find({ creator_id: creatorId });
        } catch (error) {
            console.error('Failed to get groups by creator ID', error);
            throw new ServiceError('Failed to get groups by creator ID');
        }
    }

    /**
     * Get groups where user is a member
     * @param userId - The ID of the user
     * @returns Array of groups where user is a member
     */
    async getGroupsForUser(userId: string): Promise<MobileGroupDTO[]> {
        try {
            return await this.find({ 
                $or: [
                    { creator_id: userId },
                    { '_members.user_id': { $in: [userId] } }
                ]
            });
        } catch (error) {
            console.error('Failed to get groups by member ID', error);
            throw new ServiceError('Failed to get groups by member ID');
        }
    }

    /**
     * Update an existing group
     * @param groupData - The group data to update
     * @returns The updated group
     * @throws {ServiceError} If the group is not found or update fails
     */
    async updateGroup(groupData: Partial<MobileGroupDTO>): Promise<MobileGroupDTO> {
        try {
            const updatedGroup = await this.update(groupData.id!, groupData);
            if (!updatedGroup) {
                throw new NotFoundError('Group', groupData.id!);
            }
            return updatedGroup;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to update group', error);
            throw new ServiceError('Failed to update group');
        }
    }

    /**
     * Delete a group (soft delete by changing status)
     * @param groupId - The ID of the group to delete
     */
    async deleteGroup(groupId: string): Promise<void> {
        try {
            this.deleteById(groupId);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to delete group', error);
            throw new ServiceError('Failed to delete group');
        }
    }

    async joinGroupByInviteCode(inviteCode: string, userId: string): Promise<MobileGroupDTO> {
        try {
            const group = await this.getGroupByInviteCode(inviteCode);
            if (!group) {
                throw new NotFoundError('Group', inviteCode);
            }

            if (group._members?.some(m => m.user_id === userId)) {
                return group
            }

            const newGroup =await this.addMember(group.id!, userId);
            return newGroup;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to join group by invite code');
        }
    }
    /**
     * Add a member to a group
     * @param groupId - The ID of the group
     * @param userId - The ID of the user to add
     * @returns The updated group
     */
    async addMember(groupId: string, userId: string): Promise<MobileGroupDTO> {
        try {
            console.log('Adding member to group', groupId, userId);
            const group = await this.getGroupById(groupId);
            if (!group) {
                throw new NotFoundError('Group', groupId);
            }

            // Check if user is already a member
            const isAlreadyMember = group._members?.some(m => m.user_id === userId);
            if (isAlreadyMember) {
                throw new ServiceError('User is already a member of this group');
            }


            console.log('Group members', group._members);
            const updatedGroup = await this.model.findByIdAndUpdate(
                toMongooseId(groupId),
                { 
                    $push: { 
                        members: {
                            user_id: toMongooseId(userId),
                            role: MobileGroupMemberRole.MEMBER,
                            joined_at: new Date(),
                            last_active: new Date()
                        }
                    } 
                },
                { new: true }
            );
            console.log('Updated group', updatedGroup);
            return MobileGroupDocumentToDTO(updatedGroup!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to add member to group', error);
            throw new ServiceError('Failed to add member to group');
        }
    }

    /**
     * Remove a member from a group
     * @param groupId - The ID of the group
     * @param userId - The ID of the user to remove
     * @returns The updated group
     */
    async removeMember(groupId: string, userId: string): Promise<MobileGroupDTO> {
        try {
            console.log('Removing member from group', groupId, userId);
            const group = await this.getGroupById(groupId);
            if (!group) {
                throw new NotFoundError('Group', groupId);
            }

            // Check if user is a member
            const isMember = group._members?.some(m => m.user_id === userId);
            if (!isMember) {
                throw new ServiceError('User is not a member of this group');
            }

            console.log('Group members', group._members);
            const updatedGroup = await this.model.findByIdAndUpdate(
                toMongooseId(groupId),
                { 
                    $pull: { 
                        members: {
                            user_id: toMongooseId(userId)
                        }
                    } 
                },
                { new: true }
            );
            console.log('Updated group', updatedGroup);
            return MobileGroupDocumentToDTO(updatedGroup!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to remove member from group', error);
            throw new ServiceError('Failed to remove member from group');
        }
    }
}

// Export a singleton instance
export const groupService = new GroupService();
