import 'server-only'

import { EventRepository, eventRepository } from '../repositories/event-repository';
import { EventModel, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { EventDTO, LineupEntry, PromoCode, TicketTier, RevenuePeriod, EventStatus } from '../dto/event.dto';
import { EventDocumentToDTO, EventDTOToEventDocument } from '@/infrastructure/mongodb/models/event';
import { sanitizeSearchText } from '@/lib/text-sanitization';

export class EventService extends BaseService<EventDTO, EventDocument, typeof EventDocumentToDTO, typeof EventDTOToEventDocument, EventRepository> {

    constructor() {
        super(EventModel, eventRepository, EventDocumentToDTO, EventDTOToEventDocument);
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
            const allEvents = await this.repository.findAll();
            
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
            const events = await this.repository.findByOrganization(organizationId);
            // console.log(events);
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
        } catch (error) {
            console.error('Error creating event:', error);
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

            // Exclude certain fields that shouldn't be updated directly
            const safeUpdateData = { ...updateData };
            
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
            if (events.some(event => !event.id)) {
                throw new ServiceError('All events must have an ID');
            }
            let totalRsvps = 0
            for (const event of events) {
                totalRsvps += await this.getRsvpCount(event.id!, period)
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
            if (events.some(event => !event.id)) {
                throw new ServiceError('All events must have an ID');
            }
            let totalRevenue = 0
            for (const event of events) {
                totalRevenue += await this.calculateEventRevenue(event.id!, revenuePeriod)
            }
            return totalRevenue
        } catch (error) {
            console.error('Error getting total revenue for all events:', error);
            throw new ServiceError('Failed to get total revenue for all events');
        }
    }

    async getTicketTierbyId(ticketTierId: string): Promise<TicketTier | null> {
        try {
            return await this.repository.getTicketTierbyId(ticketTierId);
        } catch (error) {
            if (error instanceof Error && error.message === 'Ticket tier not found') {
                throw new ServiceError('Ticket tier not found');
            }
            throw new ServiceError('Failed to get ticket tier');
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
                sanitizeSearchText(searchText),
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

    
}

export const eventService = new EventService();
