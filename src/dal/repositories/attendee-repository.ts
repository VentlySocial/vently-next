import { Attendee, AttendeeDocument } from '@/infrastructure/mongodb/models/attendee';
import { BaseRepository } from './base-repository';
import { 
    AttendeeDTO, 
    CreateAttendeeDTO, 
    UpdateAttendeeDTO, 
    AttendeeStatus,
    AttendeeEventTransaction,

} from '@/dal/dto/attendee.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { 
    AttendeeDocumentToDTO, 
    AttendeeDTOToAttendeeDocument
} from '@/infrastructure/mongodb/models/attendee';

export class AttendeeRepository extends BaseRepository<AttendeeDocument, AttendeeDTO, typeof AttendeeDocumentToDTO, typeof AttendeeDTOToAttendeeDocument> {
    constructor() {
        super(Attendee, AttendeeDocumentToDTO, AttendeeDTOToAttendeeDocument);
    }

    /**
     * Create a new attendee
     * @param attendeeData - The attendee data to create
     * @returns The created attendee DTO
     */
    async createAttendee(attendeeData: CreateAttendeeDTO): Promise<AttendeeDTO> {
        await this.ensureConnection();
        return this.create(attendeeData as AttendeeDTO);
    }

    /**
     * Update an existing attendee
     * @param id - The ID of the attendee to update
     * @param updates - The updates to apply
     * @returns The updated attendee DTO or null if not found
     */
    async updateAttendee(id: string, updates: UpdateAttendeeDTO): Promise<AttendeeDTO | null> {
        await this.ensureConnection();
        return this.update(id, updates as Partial<AttendeeDTO>);
    }

    /**
     * Remove an attendee by ID
     * @param id - The ID of the attendee to remove
     * @returns The removed attendee DTO or null if not found
     */
    async removeAttendee(id: string): Promise<AttendeeDTO | null> {
        await this.ensureConnection();
        return this.deleteById(id);
    }

    /**
     * Find attendees by organization
     * @param organizationId - The ID of the organization
     * @returns Array of attendee DTOs
     */
    async findByOrganization(organizationId: string): Promise<AttendeeDTO[]> {
        await this.ensureConnection();
        return this.find({
            'organization_relationships.organization_id': toMongooseId(organizationId)
        });
    }

    /**
     * Find attendee by phone number
     * @param phoneNumber - The phone number to search for
     * @returns The attendee DTO or null if not found
     */
    async findByPhoneNumber(phoneNumber: string): Promise<AttendeeDTO | null> {
        await this.ensureConnection();
        return this.findOne({ phone_number: phoneNumber });
    }

    /**
     * Find attendees by event ID
     * @param eventId - The ID of the event
     * @returns Array of attendee DTOs
     */
    async findByEvent(eventId: string): Promise<AttendeeDTO[]> {
        await this.ensureConnection();
        return this.find({
            'organization_relationships.event_transactions.event_id': toMongooseId(eventId)
        });
    }

    /**
     * Create an organization relationship for an attendee
     * @param attendeeId - The ID of the attendee
     * @param organizationId - The ID of the organization
     * @param relationship - The relationship data
     * @returns The created attendee DTO or null if not found
     */
    async createOrganizationRelationship(
        attendeeId: string,
        organizationId: string,
        relationship: {
            sms_opt_in?: boolean;
            email_opt_in?: boolean;
            push_opt_in?: boolean;
            first_activity_date?: Date;
            event_transactions?: Array<{
                event_id: string;
                transaction_id: string;
                transaction_date: Date;
            }>;
        }
    ): Promise<AttendeeDTO | null> {
        await this.ensureConnection();
        
        const now = new Date();
        const newRelationship = {
            organization_id: toMongooseId(organizationId),
            sms_opt_in: relationship.sms_opt_in ?? false,
            email_opt_in: relationship.email_opt_in ?? false,
            push_opt_in: relationship.push_opt_in ?? false,
            first_activity_date: relationship.first_activity_date ?? now,
            event_transactions: relationship.event_transactions?.map(tx => ({
                event_id: toMongooseId(tx.event_id),
                transaction_id: tx.transaction_id,
                transaction_date: tx.transaction_date
            })) ?? []
        };
    
    
        // Use $push to add the new relationship
        const result = await this.model.findOneAndUpdate(
            { _id: toMongooseId(attendeeId) },
            {
                $push: {
                    organization_relationships: newRelationship
                },
                $set: {
                    last_active: now
                }
            },
            { new: true }
        );
    
        if (!result) {
            throw new Error('Attendee not found');
        }
    
        return this.toDTO(result);
    }

    /**
     * Update an organization relationship for an attendee
     * @param attendeeId - The ID of the attendee
     * @param organizationId - The ID of the organization
     * @param relationship - The relationship data
     * @returns The updated attendee DTO or null if not found
     */
    async updateOrganizationRelationship(
        attendeeId: string,
        organizationId: string,
        relationship: {
            sms_opt_in?: boolean;
            email_opt_in?: boolean;
            push_opt_in?: boolean;
            first_activity_date?: Date;
            event_transactions?: Array<{
                event_id: string;
                transaction_id: string;
                transaction_date: Date;
            }>;
        }
    ): Promise<AttendeeDTO | null> {
        await this.ensureConnection();

        const update: any = {};
        const orgPath = 'organization_relationships.$';

        // Update basic relationship fields
        if (relationship.sms_opt_in !== undefined) update[`${orgPath}.sms_opt_in`] = relationship.sms_opt_in;
        if (relationship.email_opt_in !== undefined) update[`${orgPath}.email_opt_in`] = relationship.email_opt_in;
        if (relationship.push_opt_in !== undefined) update[`${orgPath}.push_opt_in`] = relationship.push_opt_in;
        if (relationship.first_activity_date) update[`${orgPath}.first_activity_date`] = relationship.first_activity_date;

        // Add event transactions if provided
        if (relationship.event_transactions?.length) {
            update.$push = {
                'organization_relationships.$.event_transactions': {
                    $each: relationship.event_transactions.map(et => ({
                        event_id: toMongooseId(et.event_id),
                        transaction_id: et.transaction_id,
                        transaction_date: et.transaction_date
                    }))
                }
            };
        }

        await this.model.findOneAndUpdate(
            {
                _id: toMongooseId(attendeeId),
                'organization_relationships.organization_id': toMongooseId(organizationId)
            },
            update,
            { new: true }
        );

        const attendeeStatusUpdate = await this.findOneAndUpdate(
            {
                _id: toMongooseId(attendeeId)
            },
            { $set: { status: AttendeeStatus.ACTIVE } },
        )

        return  attendeeStatusUpdate 
    }
   
}


 
// Export a singleton instance
export const attendeeRepository = new AttendeeRepository();
