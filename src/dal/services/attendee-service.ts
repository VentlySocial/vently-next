import 'server-only'

import { AttendeeRepository, attendeeRepository } from '../repositories/attendee-repository';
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

export class AttendeeService extends BaseService<
    AttendeeDTO, 
    AttendeeDocument, 
    typeof AttendeeDocumentToDTO, 
    typeof AttendeeDTOToAttendeeDocument, 
    AttendeeRepository
> {
    constructor() {
        super(AttendeeModel, attendeeRepository, AttendeeDocumentToDTO, AttendeeDTOToAttendeeDocument);
    }

    

    /**
     * Check if an attendee exists with the given phone number
     * @param phoneNumber - The phone number to check
     * @returns Promise that resolves to true if attendee exists, false otherwise
     * @throws ServiceError if the check fails
     */
    async attendeeExists(phoneNumber: string): Promise<boolean> {
        try {
            const attendee = await this.repository.findByPhoneNumber(phoneNumber);
            return !!attendee;
        } catch {
            throw new ServiceError('Failed to check attendee existence');
        }
    }


    async createAttendee(attendeeData: AttendeeDTO): Promise<AttendeeDTO> {
        try {
            return await this.repository.createAttendee(attendeeData);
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
    async updateAttendee(id: string, updates: AttendeeDTO): Promise<AttendeeDTO | null> {
        try {
            return await this.repository.updateAttendee(id, updates);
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
            return await this.repository.removeAttendee(id);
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
            return await this.repository.findById(id);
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
            return await this.repository.findByOrganization(organizationId);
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
            return await this.repository.findByPhoneNumber(phoneNumber);
        } catch {
            throw new ServiceError('Failed to get attendee by phone number');
        }
    }

    /**
     * Process a ticket sale for an attendee, creating a new attendee or updating an existing one
     * @param params - The attendee and ticket sale details
     * @returns The created or updated attendee DTO
     * @throws ServiceError if the operation fails
     */
    async processTicketSale(params: {
        phoneNumber: string;
        firstName: string;
        lastName?: string;
        organizationId: string;
        eventId: string;
        transactionId: string;
        transactionDate: Date;
        smsOptIn?: boolean;
        emailOptIn?: boolean;
        pushOptIn?: boolean;
    }): Promise<AttendeeDTO> {
        try {
            const {
                phoneNumber,
                firstName,
                lastName,
                organizationId,
                eventId,
                transactionId,
                transactionDate,
                smsOptIn = false,
                emailOptIn = false,
                pushOptIn = false
            } = params;

            // Check if attendee exists
            const existingAttendee = await this.getAttendeeByPhoneNumber(phoneNumber);
            const now = new Date();
            
            if (existingAttendee) {
                const existingRelationship = existingAttendee?.organization_relationships?.find(
                    rel => rel.organization_id === organizationId
                );

                if(existingRelationship){
                    return await this.repository.updateOrganizationRelationship(
                        existingAttendee.id!,
                        organizationId,
                        {
                            sms_opt_in: smsOptIn,
                            email_opt_in: emailOptIn,
                            push_opt_in: pushOptIn,
                            first_activity_date: now,
                            event_transactions: [{
                                event_id: eventId,
                                transaction_id: transactionId,
                                transaction_date: transactionDate
                            }]
                        }
                    ) || existingAttendee; // Fallback to existing if update fails
                } else {
                    return await this.repository.createOrganizationRelationship(
                        existingAttendee.id!,
                        organizationId,
                        {
                            sms_opt_in: smsOptIn,
                            email_opt_in: emailOptIn,
                            push_opt_in: pushOptIn,
                            first_activity_date: now,
                            event_transactions: [{
                                event_id: eventId,
                                transaction_id: transactionId,
                                transaction_date: transactionDate
                            }]
                        }
                    ) || existingAttendee; // Fallback to existing if update fails
                }
                // Update existing attendee with new transaction
              
            } else {
                // Create new attendee
                const newAttendee: AttendeeDTO = {
                    phone_number: phoneNumber,
                    first_name: firstName,
                    last_name: lastName,
                    status: AttendeeStatus.ACTIVE,
                    date_created: now,
                    last_active: now,
                    organization_relationships: [{
                        organization_id: organizationId,
                        sms_opt_in: smsOptIn,
                        email_opt_in: emailOptIn,
                        push_opt_in: pushOptIn,
                        first_activity_date: now,
                        event_transactions: [{
                            event_id: eventId,
                            transaction_id: transactionId,
                            transaction_date: transactionDate
                        }]
                    }]
                };
                try {
                    // Set default status if not provided
                    const dataWithDefaults: AttendeeDTO = {
                        ...newAttendee,
                        status: newAttendee.status || AttendeeStatus.NEWLY_CREATED,
                    };
                    return await this.repository.createAttendee(dataWithDefaults);
                } catch {
                    throw new ServiceError('Failed to create attendee');
                }
            }
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to process ticket sale');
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
            return await this.repository.findByEvent(eventId);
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
            return await this.repository.createOrganizationRelationship(
                attendeeId,
                organizationId,
                relationship
            );
        } catch (error: unknown) {
            const err = error as Error;
            console.error('Failed to create organization relationship:', err);
            throw new ServiceError(`Failed to create organization relationship: ${err.message}`);
        }
    }

    /**
     * Update an attendee's organization relationship
     * @param attendeeId - The ID of the attendee
     * @param organizationId - The ID of the organization
     * @param relationship - The relationship data to update
     * @returns The updated attendee DTO or null if not found
     * @throws ServiceError if update fails
     */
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
            return await this.repository.updateOrganizationRelationship(
                attendeeId,
                organizationId,
                relationship
            );
        } catch {
            throw new ServiceError('Failed to update organization relationship');
        }
    }
}

// Export a singleton instance
export const attendeeService = new AttendeeService();