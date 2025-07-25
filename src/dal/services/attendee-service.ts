import 'server-only'

import { AttendeeModel, AttendeeDocument } from '@/infrastructure/mongodb/models/attendee';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { 
    AttendeeDTO, 
    AttendeeStatus,
} from '../dto/attendee.dto';
import { 
    AttendeeDocumentToDTO, 
    AttendeeDTOToAttendeeDocument 
} from '@/infrastructure/mongodb/models/attendee';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';

export class AttendeeService extends BaseService<
    AttendeeDTO, 
    AttendeeDocument, 
    typeof AttendeeDocumentToDTO, 
    typeof AttendeeDTOToAttendeeDocument
> {
    constructor() {
        super(AttendeeModel, AttendeeDocumentToDTO, AttendeeDTOToAttendeeDocument);
    }

    /**
     * Check if an attendee exists with the given phone number
     * @param phoneNumber - The phone number to check
     * @returns Promise that resolves to true if attendee exists, false otherwise
     * @throws ServiceError if the check fails
     */
    async attendeeExists(phoneNumber: string): Promise<boolean> {
        try {
            const attendee = await this.findOne({ phone_number: phoneNumber });
            return !!attendee;
        } catch {
            throw new ServiceError('Failed to check attendee existence');
        }
    }

    async createAttendee(attendeeData: AttendeeDTO): Promise<AttendeeDTO> {
        try {
            return await this.create(attendeeData);
        } catch (error: unknown) {
            const err = error as Error;
            console.error('Failed to create attendee:', err);
            throw new ServiceError(`Failed to create attendee: ${err.message}`);
        }
    }

    /**
     * Update an existing attendee
     * @param id - The ID of the attendee to update
     * @param updates - The updates to apply
     * @returns The updated attendee DTO or null if not found
     * @throws ServiceError if update fails
     */
    async updateAttendee(id: string, updates: Partial<AttendeeDTO>): Promise<AttendeeDTO | null> {
        try {
            return await this.update(id, updates);
        } catch {
            throw new ServiceError('Failed to update attendee');
        }
    }

    /**
     * Remove an attendee by ID
     * @param id - The ID of the attendee to remove
     * @returns The removed attendee DTO or null if not found
     * @throws ServiceError if deletion fails
     */
    async removeAttendee(id: string): Promise<AttendeeDTO | null> {
        try {
            return await this.deleteById(id);
        } catch {
            throw new ServiceError('Failed to remove attendee');
        }
    }

    /**
     * Find attendee by ID
     * @param id - The ID of the attendee to find
     * @returns The attendee DTO or null if not found
     * @throws ServiceError if lookup fails
     */
    async getAttendeeById(id: string): Promise<AttendeeDTO | null> {
        try {
            return await this.findById(id);
        } catch {
            throw new ServiceError('Failed to get attendee by ID');
        }
    }

    /**
     * Find attendees by organization
     * @param organizationId - The ID of the organization
     * @returns Array of attendee DTOs
     * @throws ServiceError if lookup fails
     */
    async getAttendeesByOrganization(organizationId: string): Promise<AttendeeDTO[]> {
        try {
            return await this.find({ organization_id: toMongooseId(organizationId) });
        } catch {
            throw new ServiceError('Failed to get attendees by organization');
        }
    }

    /**
     * Find attendee by phone number
     * @param phoneNumber - The phone number to search for
     * @returns The attendee DTO or null if not found
     * @throws ServiceError if lookup fails
     */
    async getAttendeeByPhoneNumber(phoneNumber: string): Promise<AttendeeDTO | null> {
        try {
            return await this.findOne({ phone_number: phoneNumber });
        } catch {
            throw new ServiceError('Failed to get attendee by phone number');
        }
    }

    async getAttendeesByUserId(userId: string): Promise<AttendeeDTO[]> {
        try {
            return await this.find({ user_id: toMongooseId(userId) });
        } catch {
            throw new ServiceError('Failed to get attendee by user id');
        }
    }

    async getAttendeeByPhoneNumberAndOrganization(phoneNumber: string, organizationId: string): Promise<AttendeeDTO | null> {
        try {
            return await this.findOne({ 
                phone_number: phoneNumber,
                organization_id: toMongooseId(organizationId)
            });
        } catch {
            throw new ServiceError('Failed to get attendee by phone number and organization');
        }
    }

    /**
     * Process a ticket sale for an attendee, creating a new attendee or updating an existing one
     * @param params - The attendee and ticket sale details
     * @returns The created or updated attendee DTO
     * @throws ServiceError if the operation fails
     */
    async getAttendeeForOrganization(params: {
        userId: string;
        organizationId: string;
    }): Promise<{ attendee: AttendeeDTO, isNewAttendee: boolean }> {
        try {
            const {
                userId,
                organizationId
            } = params;

            let isNewAttendee = false;

            // Check if attendee exists
            let attendee = await this.findOne({ 
                user_id: toMongooseId(userId),
                organization_id: toMongooseId(organizationId)
            });

            if (!attendee) {
                attendee = await this.createAttendee({
                    user_id: userId,
                    organization_id: organizationId,
                    status: AttendeeStatus.ACTIVE,
                    sms_opt_in: false,
                    email_opt_in: false,
                    push_opt_in: false,
                });
                isNewAttendee = true;
            }

            return {
                attendee,
                isNewAttendee
            };
        } catch (error: unknown) {
            const err = error as Error;
            console.error('Failed to process ticket sale:', err);
            throw new ServiceError(`Failed to process ticket sale: ${err.message}`);
        }
    }

    /**
     * Find attendees by event ID
     * @param eventId - The ID of the event
     * @returns Array of attendee DTOs
     * @throws ServiceError if lookup fails
     */
    async getAttendeesByEvent(eventId: string): Promise<AttendeeDTO[]> {
        try {
            return await this.find({ event_id: toMongooseId(eventId) });
        } catch {
            throw new ServiceError('Failed to get attendees by event');
        }
    }

    async createAttendeeOrganizationRelationship(
        attendeeId: string,
        organizationId: string,
        relationship: {
            sms_opt_in?: boolean;
            email_opt_in?: boolean;
            push_opt_in?: boolean;
        }
    ): Promise<AttendeeDTO | null> {
        try {
            const attendee = await this.model.findByIdAndUpdate(
                toMongooseId(attendeeId),
                {
                    $push: {
                        organization_relationships: {
                            organization_id: toMongooseId(organizationId),
                            ...relationship
                        }
                    }
                },
                { new: true }
            );
            
            return attendee ? this.toDTO(attendee) : null;
        } catch {
            throw new ServiceError('Failed to create attendee organization relationship');
        }
    }

    async updateAttendeeOrganizationRelationship(
        attendeeId: string,
        organizationId: string,
        relationship: {
            sms_opt_in?: boolean;
            email_opt_in?: boolean;
            push_opt_in?: boolean;
        }
    ): Promise<AttendeeDTO | null> {
        try {
            const attendee = await this.model.findOneAndUpdate(
                { 
                    _id: toMongooseId(attendeeId),
                    'organization_relationships.organization_id': toMongooseId(organizationId)
                },
                {
                    $set: Object.fromEntries(
                        Object.entries(relationship).map(([key, value]) => 
                            [`organization_relationships.$.${key}`, value]
                        )
                    )
                },
                { new: true }
            );
            
            return attendee ? this.toDTO(attendee) : null;
        } catch {
            throw new ServiceError('Failed to update attendee organization relationship');
        }
    }
}

// Export a singleton instance
export const attendeeService = new AttendeeService();