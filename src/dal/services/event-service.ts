import { EventRepository, eventRepository } from '../repositories/event-repository';
import { Event, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { EventDTO } from '../dto/event.dto';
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
}

export const eventService = new EventService();
