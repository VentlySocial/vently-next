import {  EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseRepository } from './base-repository';
import { EventDTO, LineupEntry, PromoCode, TicketTier, RevenuePeriod, TicketTransactionStatus } from '@/dal/dto/event.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId'
import { EventDocumentToDTO, EventDTOToEventDocument } from '@/infrastructure/mongodb/models/event';

export class EventRepository extends BaseRepository<EventDocument, EventDTO, typeof EventDocumentToDTO, typeof EventDTOToEventDocument> {
    constructor() {
        super("Event", EventDocumentToDTO, EventDTOToEventDocument);
    }

    /**
     * Create a new event
     * @param eventData - The event data to create
     * @returns The created event
     */
    async createEvent(eventData: EventDTO): Promise<EventDTO> {
        await this.ensureConnection();
        return this.create(eventData);
    }

    /**
     * Update an existing event
     * @param eventId - The ID of the event to update
     * @param updateData - The data to update the event with
     * @returns The updated event or null if not found
     */
    async updateEvent(eventId: string, updateData: Partial<EventDTO>): Promise<EventDTO | null> {
        await this.ensureConnection();
        
        // Create a clean update object with only the fields we want to update
        const update: Partial<EventDTO> = {};
        
        // Define allowed fields and their types for type safety
        const allowedFields = {
            name: 'string',
            description: 'string',
            event_times: 'object',
            status: 'string',
            geo_area_name: 'string',
            location: 'object',
            primary_color: 'string',
            is_event_series: 'boolean',
            is_scrapped: 'boolean',
            third_party_ticketing_details: 'object'
        } as const;
        
        // Only include fields that are in the allowed list and have the correct type
        // Type guard to check if key is a valid key of EventDTO and get its type
        type AllowedKey = keyof typeof allowedFields;
        const isEventDTOKey = (key: string): key is AllowedKey => {
            return key in allowedFields;
        };

        // Function to safely set the value with proper type checking
        const setValue = <K extends AllowedKey>(key: K, value: unknown) => {
            const allowedType = allowedFields[key];
            if (value === null || 
                (allowedType === 'object' && value !== null && typeof value === 'object') ||
                (allowedType !== 'object' && typeof value === allowedType)) {
                // At this point, TypeScript knows the types match
                update[key] = value as EventDTO[K];
            }
        };

        Object.entries(updateData).forEach(([key, value]) => {
            if (isEventDTOKey(key)) {
                setValue(key, value);
            }
        });
        
        if (Object.keys(update).length === 0) {
            return null; // No valid fields to update
        }
        
        // Use findOneAndUpdate directly with $set
        const updatedDoc = await this.model.findOneAndUpdate(
            { _id: toMongooseId(eventId) },
            { $set: update },
            { new: true, runValidators: true }
        );
        
        return updatedDoc ? this.toDTO(updatedDoc) : null;
    }

    //READ OPERATIONS
    /**
     * Find events by organization
     * @param organizationId - The ID of the organization to find events by
     * @returns The events found
     */
    async findByOrganization(organizationId: string): Promise<EventDTO[]> {
        await this.ensureConnection();
        const query = { organization_id: toMongooseId(organizationId) };
        return this.find(query);
    }

    async getTicketTierbyId(ticketTierId: string): Promise<TicketTier | null> {
        await this.ensureConnection();
        const query = { ticketTierId: toMongooseId(ticketTierId) };
        return this.model.findOne(query);
    }

    /**
     * Find events by searching name and description
     * @param searchText - The text to search for in name and description
     * @param organizationId - The optional ID of the organization to find the event by
     * @returns The events found
     */
    async findByNameOrDescription(searchText: string, organizationId?: string): Promise<EventDTO[]> {
        await this.ensureConnection();
        
        // Create the base query with regex search on both name and description
        const textSearchQuery = {
            $or: [
                { name: { $regex: searchText, $options: 'i' } },
                { description: { $regex: searchText, $options: 'i' } }
            ]
        };
        
        // Add community filter if provided
        const query = organizationId 
            ? { ...textSearchQuery, organization_id: toMongooseId(organizationId) }
            : textSearchQuery;
        
        return this.find(query);
    }

    /**
     * Add a lineup entry to an event
     * @param eventId - The ID of the event
     * @param lineupEntry - The lineup entry to add
     * @returns The updated event
     */
    async addLineupEntry(eventId: string, lineupEntry: LineupEntry): Promise<EventDTO | null> {
        await this.ensureConnection();
        const event = await this.model.findByIdAndUpdate(
            toMongooseId(eventId),
            { $push: { lineup: lineupEntry } },
            { new: true }
        );
        return event ? this.toDTO(event) : null;
    }

    /**
     * Update a lineup entry in an event
     * @param eventId - The ID of the event
     * @param lineupEntryId - The ID of the lineup entry to update
     * @param updateData - The data to update
     * @returns The updated event
     */
    async updateLineupEntry(
        eventId: string,
        lineupEntryId: string,
        updateData: Partial<LineupEntry>
    ): Promise<EventDTO | null> {
        await this.ensureConnection();
        
        // Remove id from update data if present to prevent changing the ID
        const safeUpdateData = { ...updateData }
        delete safeUpdateData.id;
        
        const event = await this.model.findOneAndUpdate(
            { 
                _id: toMongooseId(eventId),
                'lineup.id': lineupEntryId 
            },
            { 
                $set: Object.fromEntries(
                    Object.entries(safeUpdateData).map(([key, value]) => 
                        [`lineup.$.${key}`, value]
                    )
                )
            },
            { new: true }
        );
        
        return event ? this.toDTO(event) : null;
    }

    /**
     * Remove a lineup entry from an event
     * @param eventId - The ID of the event
     * @param lineupEntryId - The ID of the lineup entry to remove
     * @returns The updated event
     */
    async removeLineupEntry(eventId: string, lineupEntryId: string): Promise<EventDTO | null> {
        await this.ensureConnection();
        const event = await this.model.findByIdAndUpdate(
            toMongooseId(eventId),
            { $pull: { lineup: { id: lineupEntryId } } },
            { new: true }
        );
        return event ? this.toDTO(event) : null;
    }

    /**
     * Add a promo code to an event
     * @param eventId - The ID of the event
     * @param promoCode - The promo code to add
     * @returns The updated event with the new promo code
     */
    async addPromoCode(eventId: string, promoCode: PromoCode): Promise<EventDTO | null> {
        await this.ensureConnection();
        const event = await this.model.findByIdAndUpdate(
            toMongooseId(eventId),
            { $push: { promo_codes: promoCode } },
            { new: true }
        );
        return event ? this.toDTO(event) : null;
    }

    
    /**
     * Update a promo code in an event
     * @param eventId - The ID of the event
     * @param promoCodeId - The ID of the promo code to update
     * @param updateData - The data to update
     * @returns The updated event with the modified promo code
     */
    async updatePromoCode(
        eventId: string,
        promoCodeId: string,
        updateData: Partial<PromoCode>
    ): Promise<EventDTO | null> {
        await this.ensureConnection();
        
        // Remove id from update data if present to prevent changing the ID
        const safeUpdateData = { ...updateData }
        delete safeUpdateData.id;
        
        // Build the update object dynamically
        const updateObject: { [key: string]: string | number | Date | string[] }= {};
        Object.entries(safeUpdateData).forEach(([key, value]) => {
            updateObject[`promo_codes.$.${key}`] = value;
        });
        
        const event = await this.model.findOneAndUpdate(
            { 
                _id: toMongooseId(eventId),
                'promo_codes.id': promoCodeId 
            },
            { $set: updateObject },
            { new: true }
        );
        
        return event ? this.toDTO(event) : null;
    }

    /**
     * Remove a promo code from an event
     * @param eventId - The ID of the event
     * @param promoCodeId - The ID of the promo code to remove
     * @returns The updated event without the removed promo code
     */
    async removePromoCode(eventId: string, promoCodeId: string): Promise<EventDTO | null> {
        await this.ensureConnection();
        const event = await this.model.findByIdAndUpdate(
            toMongooseId(eventId),
            { $pull: { promo_codes: { id: promoCodeId } } },
            { new: true }
        );
        return event ? this.toDTO(event) : null;
    }

    /**
     * Add a ticket tier to an event
     * @param eventId - The ID of the event
     * @param ticketTier - The ticket tier to add
     * @returns The updated event with the new ticket tier
     */
    async addTicketTier(eventId: string, ticketTier: TicketTier): Promise<EventDTO | null> {
        await this.ensureConnection();
        const event = await this.model.findByIdAndUpdate(
            toMongooseId(eventId),
            { $push: { ticket_tiers: ticketTier } },
            { new: true }
        );
        return event ? this.toDTO(event) : null;
    }

    /**
     * Update a ticket tier in an event
     * @param eventId - The ID of the event
     * @param ticketTierId - The ID of the ticket tier to update
     * @param updateData - The data to update
     * @returns The updated event with the modified ticket tier
     */
    async updateTicketTier(
        eventId: string,
        ticketTierId: string,
        updateData: Partial<TicketTier>
    ): Promise<EventDTO | null> {
        await this.ensureConnection();
        
        // Remove id from update data if present to prevent changing the ID
        const safeUpdateData = { ...updateData }
        delete safeUpdateData.id;
        
        // Build the update object dynamically with proper typing
        const updateObject: Record<string, unknown> = {};
        Object.entries(safeUpdateData).forEach(([key, value]) => {
            updateObject[`ticket_tiers.$.${key}`] = value;
        });
        
        const event = await this.model.findOneAndUpdate(
            { 
                _id: toMongooseId(eventId),
                'ticket_tiers.id': ticketTierId 
            },
            { $set: updateObject },
            { new: true }
        );
        
        return event ? this.toDTO(event) : null;
    }

    /**
     * Remove a ticket tier from an event
     * @param eventId - The ID of the event
     * @param ticketTierId - The ID of the ticket tier to remove
     * @returns The updated event without the removed ticket tier
     */
    async removeTicketTier(eventId: string, ticketTierId: string): Promise<EventDTO | null> {
        await this.ensureConnection();
        
        // First, check if there are any transactions using this ticket tier
        const event = await this.model.findOne({
            _id: toMongooseId(eventId),
            'ticket_tiers.id': ticketTierId,
            'ticket_transactions.entry_ticket_groups.ticket_tier_id': ticketTierId
        });

        if (event) {
            throw new Error('Cannot delete ticket tier with existing transactions');
        }

        const updatedEvent = await this.model.findByIdAndUpdate(
            toMongooseId(eventId),
            { $pull: { ticket_tiers: { id: ticketTierId } } },
            { new: true }
        );
        
        return updatedEvent ? this.toDTO(updatedEvent) : null;
    }
    
    /**
     * Calculate the total revenue for an event
     * @param eventId - The ID of the event
     * @param period - The time period to calculate revenue for (defaults to lifetime)
     * @returns The calculated revenue amount
     * @throws {Error} If the event is not found
     */
    async calculateEventRevenue(eventId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        await this.ensureConnection();
        
        const event = await this.model.findById(toMongooseId(eventId));
        if (!event) {
            throw new Error('Event not found');
        }

        let startDate: Date | undefined;
        const now = new Date();
        
        switch (period) {
            case RevenuePeriod.LAST_24_HOURS:
                startDate = new Date(now.getTime() - (24 * 60 * 60 * 1000));
                break;
            case RevenuePeriod.LAST_7_DAYS:
                startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
                break;
            case RevenuePeriod.LAST_30_DAYS:
                startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
                break;
            case RevenuePeriod.LIFETIME:
            default:
                startDate = undefined;
        }

        if (event.ticket_transactions?.length === 0) {
            return 0;
        }

        const transactions = event.ticket_transactions!
            .filter(tx => 
                tx.transaction_status === TicketTransactionStatus.SALE_COMPLETED &&
                (startDate === undefined || tx.purchase_date >= startDate) &&
                (!tx.total_refunded || tx.total_refunded === 0)
            );

        return transactions.reduce((total, tx) => {
            return total + (tx.total_amount ?? 0) - (tx.total_tax ?? 0) - (tx.total_fee ?? 0);
        }, 0);
    }


    /**
     * Get the count of RSVPs for an event
     * @param eventId - The ID of the event
     * @param period - The time period to count RSVPs for (defaults to lifetime)
     * @returns The count of RSVPs
     * @throws {Error} If the event is not found
     */
    async getRsvpCount(eventId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        await this.ensureConnection();
        
        const event = await this.model.findById(toMongooseId(eventId));
        if (!event) {
            throw new Error('Event not found');
        }

        let startDate: Date | undefined;
        const now = new Date();
        
        switch (period) {
            case RevenuePeriod.LAST_24_HOURS:
                startDate = new Date(now.getTime() - (24 * 60 * 60 * 1000));
                break;
            case RevenuePeriod.LAST_7_DAYS:
                startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
                break;
            case RevenuePeriod.LAST_30_DAYS:
                startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
                break;
            case RevenuePeriod.LIFETIME:
            default:
                startDate = undefined;
        }

        if (event.ticket_transactions?.length === 0) {
            return 0;
        }

        const transactions = event.ticket_transactions!
            .filter(tx => 
                tx.transaction_status === TicketTransactionStatus.SALE_COMPLETED &&
                (startDate === undefined || tx.purchase_date >= startDate) &&
                (!tx.total_refunded || tx.total_refunded === 0)
            );

        return transactions.reduce((total, tx) => {
            return total + tx.tickets.length;
        }, 0);
    }



    
    
    /**
     * Search for events by name with pagination
     * @param searchText - The text to search for in event names
     * @param organizationId - Optional organization ID to filter by
     * @param page - Page number (1-based)
     * @param limit - Number of results per page
     * @returns Object containing events and pagination info
     */
    async searchForEventByName(
        searchText: string,
        organizationId?: string,
        page: number = 1,
        limit: number = 10
    ): Promise<{ events: EventDTO[], total: number, page: number, totalPages: number }> {
        await this.ensureConnection();
        
        const query:  {
            name: { $regex: string; $options: string };
            status: { $ne: string };
            organization_id?: string; // We'll fix this in a moment
        } = {
            name: { $regex: searchText, $options: 'i' },
            status: { $ne: 'deleted' } // Don't return deleted events
        };

        if (organizationId) {
            query.organization_id = organizationId
        }

        const skip = (page - 1) * limit;
        
        const [events, total] = await Promise.all([
            this.model.find(query)
                .sort({ 'event_times.start_date': -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            this.model.countDocuments(query)
        ]);

        return {
            events: events.map(event => EventDocumentToDTO(event)),
            total,
            page,
            totalPages: Math.ceil(total / limit)
        };
    }

   
}
// Export a singleton instance
export const eventRepository = new EventRepository(); 