import { EventRepository, eventRepository } from '../repositories/event-repository';
import { Event, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { EventDTO, LineupEntry, PromoCode, TicketTier, RevenuePeriod } from '../dto/event.dto';
import { EventDocumentToDTO, EventDTOToEventDocument } from '@/infrastructure/mongodb/models/event';

export class EventService extends BaseService<EventDTO, EventDocument, typeof EventDocumentToDTO, typeof EventDTOToEventDocument, EventRepository> {

    constructor() {
        super(Event, eventRepository, EventDocumentToDTO, EventDTOToEventDocument);
    }

    async getOrganizationEvents(organizationId: string): Promise<EventDTO[]> {
        try {
            const events = await this.repository.findByOrganization(organizationId);
            return events;
        } catch {
            throw new ServiceError('Failed to get community events');
        }
    }

    async getEventById(eventId: string): Promise<EventDTO | null> {
        try {
            const event = await this.repository.findById(eventId);
            return event ? event : null;
        } catch {
            throw new ServiceError('Failed to get event by ID');
        }
    }

    async createEvent(eventData: EventDTO): Promise<EventDTO> {
        try {
            const event = await this.repository.createEvent(eventData);
            return event;
        } catch {
            throw new ServiceError('Failed to create event');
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

            // Prevent updating certain fields
            const { id, organization_id, created_by_id, ticket_transactions, ...safeUpdateData } = updateData;
            
            // Update the event
            const updatedEvent = await this.repository.updateEvent(eventId, safeUpdateData);
            
            if (!updatedEvent) {
                throw new ServiceError('Failed to update event');
            }

            return updatedEvent;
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
            const event = await this.repository.addLineupEntry(eventId, lineupEntry);
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return event;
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
            const event = await this.repository.updateLineupEntry(eventId, lineupEntryId, updateData);
            if (!event) {
                throw new ServiceError('Event or lineup entry not found');
            }
            return event;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to update lineup entry');
        }
    }

    async removeLineupEntry(eventId: string, lineupEntryId: string): Promise<EventDTO> {
        try {
            const event = await this.repository.removeLineupEntry(eventId, lineupEntryId);
            if (!event) {
                throw new ServiceError('Event or lineup entry not found');
            }
            return event;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove lineup entry');
        }
    }

    async addPromoCode(eventId: string, promoCode: PromoCode): Promise<EventDTO> {
        try {
            const event = await this.repository.addPromoCode(eventId, promoCode);
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return event;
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
            const event = await this.repository.updatePromoCode(eventId, promoCodeId, updateData);
            if (!event) {
                throw new ServiceError('Event or promo code not found');
            }
            return event;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to update promo code');
        }
    }

    async removePromoCode(eventId: string, promoCodeId: string): Promise<EventDTO> {
        try {
            const event = await this.repository.removePromoCode(eventId, promoCodeId);
            if (!event) {
                throw new ServiceError('Event or promo code not found');
            }
            return event;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove promo code');
        }
    }

    async addTicketTier(eventId: string, ticketTier: TicketTier): Promise<EventDTO> {
        try {
            const event = await this.repository.addTicketTier(eventId, ticketTier);
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return event;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to add ticket tier');
        }
    }

    async updateTicketTier(
        eventId: string,
        ticketTierId: string,
        updateData: Partial<TicketTier>
    ): Promise<EventDTO> {
        try {
            const event = await this.repository.updateTicketTier(eventId, ticketTierId, updateData);
            if (!event) {
                throw new ServiceError('Event or ticket tier not found');
            }
            return event;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to update ticket tier');
        }
    }

    async removeTicketTier(eventId: string, ticketTierId: string): Promise<EventDTO> {
        try {
            const event = await this.repository.removeTicketTier(eventId, ticketTierId);
            if (!event) {
                throw new ServiceError('Event or ticket tier not found');
            }
            return event;
        } catch (error) {
            if (error instanceof Error && error.message === 'Cannot delete ticket tier with existing transactions') {
                throw new ServiceError('Cannot delete ticket tier with existing transactions');
            }
            if (error instanceof ServiceError) throw error;
            throw new ServiceError('Failed to remove ticket tier');
        }
    }


    async calculateEventRevenue(eventId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {
            return await this.repository.calculateEventRevenue(eventId, period);
        } catch (error) {
            if (error instanceof Error && error.message === 'Event not found') {
                throw new ServiceError('Event not found');
            }
            throw new ServiceError('Failed to calculate event revenue');
        }
    }

    async getRsvpCount(eventId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {
            return await this.repository.getRsvpCount(eventId, period);
        } catch (error) {
            if (error instanceof Error && error.message === 'Event not found') {
                throw new ServiceError('Event not found');
            }
            throw new ServiceError('Failed to get RSVP count');
        }
    }

    async totalRsvpsForOrganization(organizationId: string, period: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {
            const events = await this.repository.findByOrganization(organizationId)
            let totalRsvps = 0
            for (const event of events) {
                totalRsvps += await this.getRsvpCount(event.id, period)
            }
            return totalRsvps
        } catch (error) {
            console.error('Error getting total RSVPs for all events:', error);
            throw new ServiceError('Failed to get total RSVPs for all events');
        }
    }
    
    async totalRevenueForOrganization(organizationId: string, revenuePeriod: RevenuePeriod = RevenuePeriod.LIFETIME): Promise<number> {
        try {
            const events = await this.repository.findByOrganization(organizationId)
            let totalRevenue = 0
            for (const event of events) {
                totalRevenue += await this.calculateEventRevenue(event.id, revenuePeriod)
            }
            return totalRevenue
        } catch (error) {
            console.error('Error getting total revenue for all events:', error);
            throw new ServiceError('Failed to get total revenue for all events');
        }
    }

    /**
     * Search for events by name with pagination
     * @param searchText - The text to search for in event names
     * @param organizationId - Optional organization ID to filter by
     * @param page - Page number (1-based, default: 1)
     * @param limit - Number of results per page (default: 10, max: 100)
     * @returns Object containing events and pagination info
     * @throws {ServiceError} If the search operation fails
     */
    async searchForEventByName(
        searchText: string,
        organizationId?: string,
        page: number = 1,
        limit: number = 10
    ): Promise<{ events: EventDTO[]; total: number; page: number; totalPages: number }> {
        try {
            // Validate input
            if (!searchText || typeof searchText !== 'string') {
                throw new ServiceError('Search text is required and must be a string');
            }

            // Ensure page is at least 1
            page = Math.max(1, Math.floor(page));
            
            // Ensure limit is between 1 and 100
            limit = Math.min(100, Math.max(1, Math.floor(limit)));

            // Delegate to repository
            const result = await this.repository.searchForEventByName(
                searchText.trim(),
                organizationId,
                page,
                limit
            );

            return {
                events: result.events,
                total: result.total,
                page: result.page,
                totalPages: result.totalPages
            };
        } catch (error) {
            console.error('Error searching events by name:', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to search events');
        }
    }

    /**
     * Check in tickets for a specific ticket group within a transaction
     * @param eventId - The ID of the event
     * @param transactionId - The ID of the transaction
     * @param ticketTierId - The ID of the ticket tier
     * @param checkInCount - Number of tickets to check in
     * @returns The updated event with the checked-in tickets
     * @throws {ServiceError} If the check-in operation fails
     */
    async checkInEntryTicketGroup(
        eventId: string,
        transactionId: string,
        ticketTierId: string,
        checkInCount: number
    ): Promise<EventDTO> {
        try {
            // Validate input
            if (!eventId || typeof eventId !== 'string') {
                throw new ServiceError('Valid event ID is required');
            }
            if (!transactionId || typeof transactionId !== 'string') {
                throw new ServiceError('Valid transaction ID is required');
            }
            if (!ticketTierId || typeof ticketTierId !== 'string') {
                throw new ServiceError('Valid ticket tier ID is required');
            }
            if (typeof checkInCount !== 'number' || checkInCount <= 0) {
                throw new ServiceError('Check-in count must be a positive number');
            }

            // Delegate to repository
            const event = await this.repository.checkInEntryTicketGroup(
                eventId,
                transactionId,
                ticketTierId,
                checkInCount
            );

            if (!event) {
                throw new ServiceError('Failed to process check-in');
            }

            return event;
        } catch (error) {
            console.error('Error checking in ticket group:', error);
            
            // Handle specific error cases with appropriate error messages
            if (error instanceof Error) {
                switch (error.message) {
                    case 'Event not found':
                        throw new ServiceError('Event not found');
                    case 'Transaction not found':
                        throw new ServiceError('Ticket transaction not found');
                    case 'Ticket group not found':
                        throw new ServiceError('Ticket group not found in this transaction');
                    case 'Cannot check in more tickets than purchased':
                        throw new ServiceError('Cannot check in more tickets than purchased');
                }
            }
            
            if (error instanceof ServiceError) {
                throw error;
            }
            
            throw new ServiceError('Failed to check in tickets');
        }
    }
}

export const eventService = new EventService();
