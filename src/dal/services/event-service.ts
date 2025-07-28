import 'server-only'

import { EventModel, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { EventDTO, LineupEntry, PromoCode, TicketTier, RevenuePeriod, EventStatus, TicketTransactionStatus, TicketTransaction } from '../dto/event.dto';
import { EventDocumentToDTO, EventDTOToEventDocument } from '@/infrastructure/mongodb/models/event';
import { sanitizeSearchText } from '@/lib/text-sanitization';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { ticketsService } from './tickets-service';

export class EventService extends BaseService<EventDTO, EventDocument, typeof EventDocumentToDTO, typeof EventDTOToEventDocument> {

    constructor() {
        super(EventModel, EventDocumentToDTO, EventDTOToEventDocument);
    }

    /**
     * Get all upcoming active events
     * @returns Array of upcoming active events
     * @throws {ServiceError} If the operation fails
     */
    async getAllUpcomingActiveEvents(): Promise<EventDTO[]> {
        try {
            const currentDate = new Date();
            
            // Get all events and filter for upcoming active ones
            const allEvents = await this.findAll();
            
            const upcomingActiveEvents = allEvents.filter(event => {
                // Check if event is active (not draft)
                const isActive = event.status !== EventStatus.DRAFT && event.status !== EventStatus.DELETED;
                
                // Check if event is upcoming (start date is in the future)
                const isUpcoming = event.event_times.start_date > currentDate;
                
                return isActive && isUpcoming;
            });
            
            // Sort by start date (earliest first)
            upcomingActiveEvents.sort((a, b) => 
                a.event_times.start_date.getTime() - b.event_times.start_date.getTime()
            );
            return upcomingActiveEvents;
        } catch (error) {
            console.error('Error getting upcoming active events:', error);
            throw new ServiceError('Failed to get upcoming active events');
        }
    }

    async getOrganizationEvents(organizationId: string): Promise<EventDTO[]> {
        try {
            const events = await this.find({ organization_id: toMongooseId(organizationId) });
            return events;
        } catch {
            throw new ServiceError('Failed to get community events');
        }
    }

    async getEventById(eventId: string): Promise<EventDTO | null> {
        try {
            const event = await this.findById(eventId);
            return event ? event : null;
        } catch {
            throw new ServiceError('Failed to get event by ID');
        }
    }

    async createEvent(eventData: EventDTO): Promise<EventDTO> {
        try {
            const event = await this.create(eventData);
            return event;
        } catch (error) {
            console.error('Error creating event:', error);
            throw new ServiceError('Failed to create event');
        }
    }

    async deleteEventsByOrganizationId(organizationId: string): Promise<void> {
        const events = await this.find({ organization_id: toMongooseId(organizationId), status: { $ne: EventStatus.DELETED } });
        for (const event of events) {
            event.status = EventStatus.DELETED;
            await this.update(event.id!, event);
        }
    }

    /**
     * Update an existing event
     * @param eventId - The ID of the event to update
     * @param updateData - The data to update the event with
     * @returns The updated event
     * @throws {ServiceError} If the update operation fails
     */
    async updateEvent(eventId: string, updateData: Partial<EventDTO>): Promise<EventDTO> {
        try {
            // Validate input
            if (!eventId || typeof eventId !== 'string') {
                throw new ServiceError('Valid event ID is required');
            }
            
            if (!updateData || typeof updateData !== 'object' || Object.keys(updateData).length === 0) {
                throw new ServiceError('Update data is required');
            }

            // Check if the event exists
            const existingEvent = await this.getEventById(eventId);
            if (!existingEvent) {
                throw new ServiceError('Event not found');
            }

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
                flyer_image_id: 'string',
                primary_color: 'string',
                is_event_series: 'boolean',
                ticket_tiers: 'object',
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

            console.log(updateData);

            Object.entries(updateData).forEach(([key, value]) => {
                if (isEventDTOKey(key)) {
                    setValue(key, value);
                }
            });
            
            if (Object.keys(update).length === 0) {
                throw new ServiceError('No valid fields to update');
            }
            
            console.log(update);

            // Use findOneAndUpdate directly with $set
            const updatedDoc = await this.model.findOneAndUpdate(
                { _id: toMongooseId(eventId) },
                { $set: update },
                { new: true, runValidators: true }
            );
            
            if (!updatedDoc) {
                throw new ServiceError('Failed to update event');
            }

            return this.toDTO(updatedDoc);
        } catch (error) {
            console.error('Error updating event:', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to update event');
        }
    }

    /**
     * Add a lineup entry to an event
     * @param eventId - The ID of the event
     * @param lineupEntry - The lineup entry to add
     * @returns The updated event with the new lineup entry
     */
    async addLineupEntry(eventId: string, lineupEntry: LineupEntry): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $push: { lineup: lineupEntry } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to add lineup entry');
        }
    }

    async updateLineupEntry(
        eventId: string,
        lineupEntryId: string,
        updateData: Partial<LineupEntry>
    ): Promise<EventDTO> {
        try {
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
            
            if (!event) {
                throw new ServiceError('Event or lineup entry not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to update lineup entry');
        }
    }

    async removeLineupEntry(eventId: string, lineupEntryId: string): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $pull: { lineup: { id: lineupEntryId } } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event or lineup entry not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove lineup entry');
        }
    }

    async addPromoCode(eventId: string, promoCode: PromoCode): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $push: { promo_codes: promoCode } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to add promo code');
        }
    }

    async updatePromoCode(
        eventId: string,
        promoCodeId: string,
        updateData: Partial<PromoCode>
    ): Promise<EventDTO> {
        try {
            // Remove id from update data if present to prevent changing the ID
            const safeUpdateData = { ...updateData }
            delete safeUpdateData.id;
            
            const event = await this.model.findOneAndUpdate(
                { 
                    _id: toMongooseId(eventId),
                    'promo_codes.id': promoCodeId 
                },
                { 
                    $set: Object.fromEntries(
                        Object.entries(safeUpdateData).map(([key, value]) => 
                            [`promo_codes.$.${key}`, value]
                        )
                    )
                },
                { new: true }
            );
            
            if (!event) {
                throw new ServiceError('Event or promo code not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to update promo code');
        }
    }

    async removePromoCode(eventId: string, promoCodeId: string): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $pull: { promo_codes: { id: promoCodeId } } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event or promo code not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove promo code');
        }
    }

    async addTicketTier(eventId: string, ticketTier: Partial<TicketTier>): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $push: { ticket_tiers: ticketTier } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to add ticket tier');
        }
    }

    async removeTicketTier(eventId: string, ticketTierId: string): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $pull: { ticket_tiers: { id: ticketTierId } } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event or ticket tier not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove ticket tier');
        }
    }

    async calculateEventRevenue(eventId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {
            const event = await this.findById(eventId);
            if (!event) {
                throw new ServiceError('Event not found');
            }

            let totalRevenue = 0;
            const currentDate = new Date();

            // Filter transactions based on period
            const filteredTransactions = event.ticket_transactions?.filter(transaction => {
                if (period === RevenuePeriod.LIFETIME) {
                    return transaction.transaction_status === TicketTransactionStatus.SALE_COMPLETED;
                }
                
                const transactionDate = new Date(transaction.purchase_date);
                const startDate = new Date();
                
                switch (period) {
                    case RevenuePeriod.LAST_24_HOURS:
                        startDate.setHours(0, 0, 0, 0);
                        break;
                    case RevenuePeriod.LAST_7_DAYS:
                        startDate.setDate(startDate.getDate() - 7);
                        break;
                    case RevenuePeriod.LAST_30_DAYS:
                        startDate.setMonth(startDate.getMonth() - 1);
                        break;
                    default:
                        return transaction.transaction_status === TicketTransactionStatus.SALE_COMPLETED;
                }
                
                return transactionDate >= startDate && 
                       transactionDate <= currentDate && 
                       transaction.transaction_status === TicketTransactionStatus.SALE_COMPLETED;
            }) || [];

            // Calculate total revenue
            totalRevenue = filteredTransactions.reduce((sum, transaction) => {
                return sum + (transaction.total_amount || 0);
            }, 0);

            return totalRevenue;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to calculate event revenue');
        }
    }

    async getRsvpCount(eventId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {



            const event = await this.findById(eventId);
            if (!event) {
                throw new ServiceError('Event not found');
            }

            const currentDate = new Date();

            // Filter transactions based on period
            const filteredTransactions = event.ticket_transactions?.filter(transaction => {
                if (period === RevenuePeriod.LIFETIME) {
                    return transaction.transaction_status === TicketTransactionStatus.SALE_COMPLETED;
                }
                
                const transactionDate = new Date(transaction.purchase_date);
                const startDate = new Date();
                
                switch (period) {
                    case RevenuePeriod.LAST_24_HOURS:
                        startDate.setHours(0, 0, 0, 0);
                        break;
                    case RevenuePeriod.LAST_7_DAYS:
                        startDate.setDate(startDate.getDate() - 7);
                        break;
                    case RevenuePeriod.LAST_30_DAYS:
                        startDate.setMonth(startDate.getMonth() - 1);
                        break;
                    default:
                        return transaction.transaction_status === TicketTransactionStatus.SALE_COMPLETED;
                }
                
                return transactionDate >= startDate && 
                       transactionDate <= currentDate && 
                       transaction.transaction_status === TicketTransactionStatus.SALE_COMPLETED;
            }) || [];

            // Count unique attendees
            const uniqueAttendeeIds = new Set(
                filteredTransactions.map(transaction => transaction.attendee_id)
            );

            return uniqueAttendeeIds.size;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get RSVP count');
        }
    }

    async totalRsvpsForOrganization(organizationId: string): Promise<number> {
        try {
            const events = await this.getOrganizationEvents(organizationId);
            let totalRsvps = 0;

            for (const event of events) {
                if (event.id) {
                    totalRsvps += await ticketsService.getTicketCountByEventId(event.id);
                }
            }

            return totalRsvps;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get total RSVPs for organization');
        }
    }

    async updateTicketTier(
        eventId: string,
        ticketTierId: string,
        updateData: Partial<TicketTier>
    ): Promise<EventDTO> {
        try {
            // Remove id from update data if present to prevent changing the ID
            const safeUpdateData = { ...updateData }
            
            const event = await this.model.findOneAndUpdate(
                { 
                    _id: toMongooseId(eventId),
                    'ticket_tiers._id': toMongooseId(ticketTierId) 
                },
                { 
                    $set: Object.fromEntries(
                        Object.entries(safeUpdateData).map(([key, value]) => 
                            [`ticket_tiers.$.${key}`, value]
                        )
                    )
                },
                { new: true }
            );
            
            if (!event) {
                throw new ServiceError('Event or ticket tier not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to update ticket tier');
        }
    }

    async totalRevenueForOrganization(organizationId: string, revenuePeriod: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {
            const events = await this.getOrganizationEvents(organizationId);
            let totalRevenue = 0;

            for (const event of events) {
                if (event.id) {
                    totalRevenue += await this.calculateEventRevenue(event.id, revenuePeriod);
                }
            }

            return totalRevenue;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get total revenue for organization');
        }
    }

    async getTicketTierbyId(eventId: string, ticketTierId: string): Promise<TicketTier | null> {
        try {
            const event = await this.model.findOne({"_id": toMongooseId(eventId), 'ticket_tiers._id': toMongooseId(ticketTierId) });
            console.log(event);
            if (!event) {
                return null;
            }

            if (event.ticket_tiers) {
                const ticketTier = event.ticket_tiers.find(tier => tier._id.toString() === ticketTierId);
                if (ticketTier) {
                    return { 
                        id: ticketTier._id.toString(),
                        name: ticketTier.name,
                        description: ticketTier.description,
                        price: ticketTier.price,
                        capacity: ticketTier.capacity,
                        number_remaining: ticketTier.number_remaining,
                        sold: ticketTier.sold,
                    }
                }
            }

            return null;
        } catch (error) {
            console.error('Error getting ticket tier by ID:', error);
            throw new ServiceError('Failed to get ticket tier by ID');
        }
    }

    async searchForEventByName(
        searchText: string,
        organizationId?: string,
        page: number = 1,
        limit: number = 10
    ): Promise<{ events: EventDTO[]; total: number; page: number; totalPages: number }> {
        try {
            const sanitizedSearchText = sanitizeSearchText(searchText);
            
            // Create the base query with regex search on both name and description
            const textSearchQuery = {
                $or: [
                    { name: { $regex: sanitizedSearchText, $options: 'i' } },
                    { description: { $regex: sanitizedSearchText, $options: 'i' } }
                ]
            };
            
            // Add community filter if provided
            const query = organizationId 
                ? { ...textSearchQuery, organization_id: toMongooseId(organizationId) }
                : textSearchQuery;
            
            const result = await this.findPaginated(query, page, limit);
            
            return {
                events: result.data,
                total: result.pagination.total,
                page: result.pagination.page,
                totalPages: result.pagination.pages
            };
        } catch (error) {
            console.error('Error searching for events by name:', error);
            throw new ServiceError('Failed to search for events by name');
        }
    }

    async addTicketTransaction(eventId: string, transaction: TicketTransaction): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(toMongooseId(eventId), { $push: { ticket_transactions: transaction } }, { new: true });
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to add ticket transaction');
        }
    }
}

// Export a singleton instance
export const eventService = new EventService();
