import 'server-only'

import { MobilePlanDocument, MobilePlanDocumentToDTO, MobilePlanDTOToDocument, MobilePlanModel } from '@/infrastructure/mongodb/models/mobile/plan';
import { BaseService, ServiceError, NotFoundError } from '@/dal/services/base-service';
import { MobilePlanDTO } from '../../dto/mobile-plan.dto';
import { MobilePlanStatus } from '@/dal/dto/mobile-common.dto';
import { calculateDistance, feetToMeters } from '@/lib/distances';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class PlanService extends BaseService<MobilePlanDTO, MobilePlanDocument, typeof MobilePlanDocumentToDTO, typeof MobilePlanDTOToDocument> {

    constructor() {
        super(MobilePlanModel, MobilePlanDocumentToDTO, MobilePlanDTOToDocument);
    }

    /**
     * Create a new plan
     * @param planData - The plan data to create
     * @returns The created plan
     */
    async createPlan(planData: MobilePlanDTO): Promise<MobilePlanDTO> {
        try {
            return await this.create(planData);
        } catch (error) {
            console.error('Failed to create plan', error);
            throw new ServiceError('Failed to create plan');
        }
    }

    /**
     * Get a plan by its ID
     * @param planId - The ID of the plan to retrieve
     * @returns The plan if found, null otherwise
     */
    async getPlanById(planId: string): Promise<MobilePlanDTO | null> {
        try {
            return await this.findById(planId);
        } catch (error) {
            console.error('Failed to get plan by ID', error);
            throw new ServiceError('Failed to get plan by ID');
        }
    }

    /**
     * Get plans by creator ID
     * @param creatorId - The ID of the creator
     * @returns Array of plans created by the user
     */
    async getActivePlansByCreatorId(creatorId: string): Promise<MobilePlanDTO[]> {
        try {
            return await this.find({ creator_id: creatorId, status: MobilePlanStatus.ACTIVE });
        } catch (error) {
            console.error('Failed to get plans by creator ID', error);
            throw new ServiceError('Failed to get plans by creator ID');
        }
    }

    /**
     * Get active plans within a location radius
     * @param latitude - The latitude of the center point
     * @param longitude - The longitude of the center point
     * @param radius - The radius in meters
     * @returns Array of active plans within the radius
     */
    async getActivePlansNearLocation(latitude: number, longitude: number, radius: number): Promise<MobilePlanDTO[]> {
        try {
            const plans = await this.find({ 
                status: MobilePlanStatus.ACTIVE,
                'when.start_date': { $gte: new Date() }
            });
            // Filter by distance (simplified approach, consider using MongoDB geospatial queries for production)
            return plans.filter(plan => {
                if (!plan.location?.coordinates) return false;
                
                const distance = calculateDistance(
                    latitude,
                    longitude,
                    plan.location.coordinates.latitude,
                    plan.location.coordinates.longitude
                );
                
                return distance <= feetToMeters(radius);
            }); 
        } catch (error) {
            console.error('Failed to get active plans near location', error);
            throw new ServiceError('Failed to get active plans near location');
        }
    }

/**
     * Get active plans within a location radius
     * @param latitude - The latitude of the center point
     * @param longitude - The longitude of the center point
     * @param radius - The radius in meters
     * @returns Array of active plans within the radius
     */
async getActivePlans(): Promise<MobilePlanDTO[]> {
    try {
        const fourHoursAgo = new Date();
        fourHoursAgo.setHours(fourHoursAgo.getHours() - 8);
        
        return await this.find({ 
            status: MobilePlanStatus.ACTIVE,
            start_date: { $gte: fourHoursAgo }
        });
    } catch (error) {
        console.error('Failed to get active plans', error);
        throw new ServiceError('Failed to get active plans');
    }
}


    /**
     * Update an existing plan
     * @param planData - The plan data to update
     * @returns The updated plan
     * @throws {ServiceError} If the plan is not found or update fails
     */
    async updatePlan(planData: Partial<MobilePlanDTO>): Promise<MobilePlanDTO> {
        try {
            const updatedPlan = await this.update(planData.id!, planData);
            if (!updatedPlan) {
                throw new NotFoundError('Plan', planData.id!);
            }
            return updatedPlan;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to update plan', error);
            throw new ServiceError('Failed to update plan');
        }
    }

    /**
     * Delete a plan (soft delete by changing status)
     * @param planId - The ID of the plan to delete
     */
    async deletePlan(planId: string): Promise<void> {
        try {
            const plan = await this.getPlanById(planId);
            if (!plan) {
                throw new NotFoundError('Plan', planId);
            }

            if (plan.status === MobilePlanStatus.ACTIVE) {
                plan.status = MobilePlanStatus.CANCELLED;
                await this.update(planId, plan);
            }
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to delete plan', error);
            throw new ServiceError('Failed to delete plan');
        }
    }

    /**
     * Add a participant to a plan
     * @param planId - The ID of the plan
     * @param participantId - The ID of the participant to add
     * @returns The updated plan
     */
    async addParticipant(planId: string, user_id: string): Promise<MobilePlanDTO> {
        try {
            const plan = await this.getPlanById(planId);
            if (!plan) {
                throw new NotFoundError('Plan', planId);
            }

            // Check if participant is already in the plan
            const isAlreadyParticipant = plan._participants?.some(p => p === user_id);
            if (isAlreadyParticipant) {
                throw new ServiceError('User is already a participant in this plan');
            }

            const updatedPlan = await this.model.findByIdAndUpdate(
                toMongooseId(planId),
                { 
                    $push: { 
                        participants: toMongooseId(user_id)
                            
                    } 
                },
                { new: true }
            );

            return  MobilePlanDocumentToDTO(updatedPlan!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to add participant to plan', error);
            throw new ServiceError('Failed to add participant to plan');
        }
    }

    /**
     * Remove a participant from a plan
     * @param planId - The ID of the plan
     * @param participantId - The ID of the participant to remove
     * @returns The updated plan
     */
    async removeParticipant(planId: string, user_id: string): Promise<MobilePlanDTO> {
        try {
            const plan = await this.getPlanById(planId);
            if (!plan) {
                throw new NotFoundError('Plan', planId);
            }

            // Check if participant is in the plan
            const isParticipant = plan._participants?.some(p => p === user_id);
            if (!isParticipant) {
                throw new ServiceError('User is not a participant in this plan');
            }

            const updatedPlan = await this.model.findByIdAndUpdate(
                toMongooseId(planId),
                { 
                    $pull: { 
                        participants: toMongooseId(user_id)
                    } 
                },
                { new: true }
            );

            return MobilePlanDocumentToDTO(updatedPlan!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to remove participant from plan', error);
            throw new ServiceError('Failed to remove participant from plan');
        }
    }
}

// Export a singleton instance
export const planService = new PlanService();
