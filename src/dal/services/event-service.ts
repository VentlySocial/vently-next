import 'server-only'

import { EventModel, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { EventDTO, LineupEntry, PromoCode, TicketTier, RevenuePeriod, EventStatus, TicketTransactionStatus, TicketTransaction, EventSeriesType } from '../dto/event.dto';
import { EventDocumentToDTO, EventDTOToEventDocument } from '@/infrastructure/mongodb/models/event';
import { sanitizeSearchText } from '@/lib/text-sanitization';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { ticketsService } from './tickets-service';
import { createChannel } from '@/infrastructure/streamchat/chatService';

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
            const nonRecurringEvents = await this.getAllNonRecurringActiveUpcomingEvents();
            const parentEvents = await this.getAllParentEvents();
            const nextInSeriesEvents = await Promise.all(parentEvents.map(async (event) => {
                return await this.getNextUpcomingEventSeriesInstance(event.id!);
            }));

            const allEvents = [...nonRecurringEvents, ...nextInSeriesEvents];

            return allEvents.sort((a, b) =>
                a.event_times.start_date.getTime() - b.event_times.start_date.getTime()
            );

        } catch (error) {
            console.error('Error getting upcoming active events:', error);
            throw new ServiceError('Failed to get upcoming active events');
        }
    }

    async deleteEvent(eventId: string): Promise<void> {
        const event = await this.getEventById(eventId);

        if (!event) {
            throw new ServiceError('Event not found');
        }

        if (event.is_event_series_parent) {
            await this.deleteAllChildEvents(eventId);
        }
        else {
            await this.update(eventId, { status: EventStatus.DELETED });
        }
    }

    async deleteAllChildEvents(parentEventId: string): Promise<void> {
        const childEvents = await this.find({ event_series_parent_id: parentEventId });
        for (const childEvent of childEvents) {
            await this.update(childEvent.id!, { status: EventStatus.DELETED });
        }
    }

    async getAllParentEvents(): Promise<EventDTO[]> {
        try {
            const events = await this.find({
                $and: [
                    { $or: [
                        { is_event_series_parent: true }
                    ] },
                    { status: { $ne: EventStatus.DELETED } },
                    { status: { $ne: EventStatus.DRAFT } }
                ]
            });
            return events;
        } catch {
            throw new ServiceError('Failed to get all parent events');
        }
    }

    async getAllNonRecurringActiveUpcomingEvents(): Promise<EventDTO[]> {
        try {
            const events = await this.find({
                $and: [
                    { $or: [
                        { event_series_type: EventSeriesType.NOT_SERIES },
                        { event_series_type: { $eq: undefined } }
                    ] },
                    { status: { $ne: EventStatus.DELETED } },
                    { status: { $ne: EventStatus.DRAFT } },
                    { "event_times.start_date": { $gt: new Date() } }
                ]
            });
            return events;
        } catch {
            throw new ServiceError('Failed to get all non-recurring events');
        }
    }

    async getRecurringParentOrganizationEvents(organizationId: string): Promise<EventDTO[]> {
        try {
            const events = await this.find({ organization_id: toMongooseId(organizationId), is_event_series_parent: true, event_series_type: { $ne: EventSeriesType.NOT_SERIES } });
            return events;
        } catch {
            throw new ServiceError('Failed to get community events');
        }
    }

    async getNonRecurringOrganizationEvents(organizationId: string): Promise<EventDTO[]> {
        try {
            const events = await this.find({
                organization_id: toMongooseId(organizationId),
                $or: [
                    { event_series_type: { $eq: EventSeriesType.NOT_SERIES } },
                    { event_series_type: { $eq: undefined } }
                ]
            });
            return events;
        } catch {
            throw new ServiceError('Failed to get community events');
        }
    }

    async getPastOrganizationEvents(organizationId: string): Promise<EventDTO[]> {
        try {
            const events = await this.find({ organization_id: toMongooseId(organizationId), "event_times.start_date": { $lt: new Date() } });
            return events;
        } catch {
            throw new ServiceError('Failed to get community events');
        }
    }

    async getOrganizationEvents(organizationId: string): Promise<EventDTO[]> {
        const nonRecurringEvents = await this.getNonRecurringOrganizationEvents(organizationId);
        const recurringParentEvents = await this.getRecurringParentOrganizationEvents(organizationId);
        const nextInSeriesEvents = await Promise.all(recurringParentEvents.map(async (event) => {
            return await this.getNextUpcomingEventSeriesInstance(event.id!);
        }));

        const allEvents = [...nonRecurringEvents, ...nextInSeriesEvents];

        return allEvents.sort((a, b) =>
            a.event_times.start_date.getTime() - b.event_times.start_date.getTime()
        );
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
            await createChannel(event.id!, eventData.created_by_id, eventData.name, eventData.event_times.start_date, eventData.emoji ?? '🎯');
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
                third_party_ticketing_details: 'object',
                emoji: 'string'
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
                throw new ServiceError('No valid fields to update');
            }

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

    /**
     * Add an RSVP (user) to an event
     * @param eventId - The ID of the event
     * @param userId - The ID of the user to add as an RSVP
     * @returns The updated event with the new RSVP
     * @throws {ServiceError} If the event is not found or the operation fails
     */
    async addRsvp(eventId: string, userId: string): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $addToSet: { rsvps: toMongooseId(userId) } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to add RSVP');
        }
    }

    /**
     * Remove an RSVP (user) from an event
     * @param eventId - The ID of the event
     * @param userId - The ID of the user to remove from RSVPs
     * @returns The updated event without the RSVP
     * @throws {ServiceError} If the event is not found or the operation fails
     */
    async removeRsvp(eventId: string, userId: string): Promise<EventDTO> {
        try {
            const event = await this.model.findByIdAndUpdate(
                toMongooseId(eventId),
                { $pull: { rsvps: toMongooseId(userId) } },
                { new: true }
            );
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return this.toDTO(event);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove RSVP');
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
            const event = await this.model.findOne({ "_id": toMongooseId(eventId), 'ticket_tiers._id': toMongooseId(ticketTierId) });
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

    async getNextEventSeriesDates(eventId: string, count: number): Promise<Date[]> {
        try {
            const event = await this.findById(eventId);
            if (!event) {
                throw new ServiceError('Event not found');
            }
            if (!event.event_series_type || event.event_series_type === EventSeriesType.NOT_SERIES) {
                throw new ServiceError('Event is not a series');
            }

            const dates: Date[] = [];
            const currentDate = new Date();
            let nextDate = new Date(event.event_times.start_date);

            // Defensive: ensure event_series_selections is present and non-empty
            const selections = event.event_series_selections ?? [];
            if (!Array.isArray(selections) || selections.length === 0)
                throw new ServiceError('Event series selections are missing or empty');

            while (dates.length < count) {
                if (nextDate > currentDate)
                    dates.push(new Date(nextDate));

                if (event.event_series_type === EventSeriesType.WEEKLY) {
                    const dayOfWeek = nextDate.getDay();
                    // Find the next selected day after the current day of week
                    const sortedDays = [...selections].sort((a, b) => a - b);
                    const nextSelected = sortedDays.find(day => day > dayOfWeek);
                    let daysToAdd: number;
                    if (typeof nextSelected === 'number') {
                        daysToAdd = nextSelected - dayOfWeek;
                    } else {
                        // Wrap to the first selected day in the next week
                        daysToAdd = 7 - dayOfWeek + sortedDays[0];
                    }
                    nextDate = new Date(nextDate);
                    nextDate.setDate(nextDate.getDate() + daysToAdd);
                } else if (event.event_series_type === EventSeriesType.MONTHLY) {
                    const dayOfMonth = nextDate.getDate();
                    const sortedDays = [...selections].sort((a, b) => a - b);
                    const nextSelected = sortedDays.find(day => day > dayOfMonth);
                    let monthToAdd: number, targetDay: number;
                    if (typeof nextSelected === 'number') {
                        monthToAdd = 0;
                        targetDay = nextSelected;
                    } else {
                        monthToAdd = 1;
                        targetDay = sortedDays[0];
                    }
                    nextDate = new Date(nextDate);
                    nextDate.setMonth(nextDate.getMonth() + monthToAdd, targetDay);
                } else {
                    // Defensive: break to avoid infinite loop for unsupported types
                    break;
                }
            }

            return dates;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get next event series dates');
        }
    }

    async getEventSeriesParent(eventId: string): Promise<EventDTO> {
        try {
            const event = await this.findById(eventId);
            if (!event) {
                throw new ServiceError('Event not found');
            }
            if (!event.event_series_type || event.event_series_type === EventSeriesType.NOT_SERIES) {
                throw new ServiceError('Event is not a series');
            }

            if (!event.event_series_parent_id || event.is_event_series_parent) {
                return event;
            }

            const parentEvent = await this.findById(event.event_series_parent_id!);
            return parentEvent!
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get event series parent');
        }
    }

    async getNextEventSeriesInstance(eventId: string): Promise<EventDTO> {
        const nextDate = (await this.getNextEventSeriesDates(eventId, 1))[0];

        const nextEvent = await this.getEventFromParentAndDate(eventId, nextDate);
        if (nextEvent) {
            return nextEvent;
        }

        return await this.getEventSeriesInstance(eventId, nextDate);
    }

    async isValidEventSeriesDate(eventId: string, date: Date): Promise<boolean> {
        try {
            const event = await this.getEventSeriesParent(eventId);

            let eventDate = new Date(event.event_times.start_date);
            while (eventDate < date) {
                eventDate = (await this.getNextEventSeriesDates(event.id!, 1))[0];

                if (eventDate.getTime() === date.getTime()) {
                    return true;
                }
            }

            console.log('event', event);
            console.log('date', date);

            return false;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to check if date is a valid event series date');
        }
    }

    async getEventFromParentAndDate(eventId: string, date: Date): Promise<EventDTO | null> {
        try {

            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            return await this.findOne({
                $and: [
                    { event_series_parent_id: eventId },
                    { "event_times.start_date": { $gte: startOfDay, $lte: endOfDay } }
                ],
                event_series_type: { $ne: EventSeriesType.NOT_SERIES }
            });

        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get event from parent and date');
        }
    }

    async getEventSeriesInstance(eventId: string, date: Date): Promise<EventDTO> {
        try {
            const event = await this.getEventSeriesParent(eventId);
            const isValid = await this.isValidEventSeriesDate(event.id!, date);

            if (!isValid) {
                throw new ServiceError('Date is not a valid event series date');
            }

            const existingEvent = await this.getEventFromParentAndDate(event.id!, date);
            if (existingEvent) {
                return existingEvent;
            }


            const newEvent = {
                ...event,
                id: undefined,
                created_at: undefined,
                updated_at: undefined,
                event_times: {
                    start_date: date,
                    timezone: event.event_times.timezone,
                },
                is_event_series_parent: false,
                event_series_parent_id: event.id!,
            }

            return await this.create(newEvent);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to create event series instance');
        }
    }

    async getNextUpcomingEventSeriesInstance(eventId: string): Promise<EventDTO> {
        try {
            let event = await this.getEventSeriesParent(eventId);

            const currentDate = new Date();

            while (event.event_times.start_date < currentDate) {
                event = await this.getNextEventSeriesInstance(event.id!);
            }

            return event;

        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to get next upcoming event series instance');
        }
    }
}
// Export a singleton instance
export const eventService = new EventService();
