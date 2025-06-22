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
}

export const eventService = new EventService();
