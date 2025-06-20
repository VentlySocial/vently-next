import { EventRepository, eventRepository } from '../repositories/event-repository';
import { Event, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError, ValidationError } from '@/dal/services/base-service';
import { isValidCoordinate } from '@/lib/longitudeLatitude';
import { v4 as uuidv4 } from 'uuid';
import { EventDTO, UpdateEventDTO, EventStatus } from '../dto/event.dto';
import { EventDocumentToDTO } from '@/infrastructure/mongodb/models/event';

export class EventService extends BaseService<EventDTO, UpdateEventDTO, EventDocument, (doc: EventDocument) => EventDTO, EventRepository> {

    constructor() {
        super(Event, eventRepository, EventDocumentToDTO);

        this.cleanCreate = async (createEvents: EventDTO[]): Promise<EventDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedEvents = createEvents.map((createEvent, index) => {
                // Data transformation (necessary)
                createEvent.name = createEvent.name?.trim() || "";
                createEvent.flyer_image_id = createEvent.flyer_image_id?.trim();
                createEvent.description = createEvent.description?.trim() || "";
                createEvent.geo_area_name = createEvent.geo_area_name?.trim() || "";
                createEvent.music_genres = createEvent.music_genres || [];
                createEvent.web_links = createEvent.web_links || [];
                createEvent.lineup = createEvent.lineup || [];
                createEvent.ticket_tiers = createEvent.ticket_tiers || [];

                // Business logic validations (necessary)
                if (createEvent.event_times?.start_date && createEvent.event_times?.end_date) {
                    if (createEvent.event_times.start_date > createEvent.event_times.end_date) {
                        errors.push(new ValidationError(
                            `Event at index ${index} has a start date after the end date`
                        ));
                    }
                }

                createEvent.location.address = createEvent.location.address?.trim() || "";
                createEvent.location.city = createEvent.location.city?.trim() || "";
                createEvent.location.state = createEvent.location.state?.trim() || "";
                createEvent.location.zip_code = createEvent.location.zip_code?.trim() || "";
                if (createEvent.location?.coordinates) {
                    if (!isValidCoordinate(
                        createEvent.location.coordinates.latitude,
                        createEvent.location.coordinates.longitude
                    )) {
                        errors.push(new ValidationError(
                            `Event at index ${index} has invalid coordinates`
                        ));
                    }
                }

                createEvent.ticket_tiers = createEvent.ticket_tiers.map((tier) => {
                    tier.id = uuidv4();
                    tier.name = tier.name.trim();
                    tier.description = tier.description.trim();
                    if (tier.price !== null && (tier.price < 0 || !Number.isInteger(tier.price))) {
                        errors.push(new ValidationError(
                            `Event at index ${index} has invalid ticket tier price`
                        ));
                    }
                    return tier;
                });

                return createEvent;
            });

            if (errors.length > 0) {
                throw new ServiceError('Validation failed');
            }

            return cleanedEvents;
        };

        this.cleanUpdate = async (updateEvents: UpdateEventDTO[]): Promise<UpdateEventDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedEvents = updateEvents.map((updateEvent, index) => {
                // Data transformation (necessary)
                if (updateEvent.name !== undefined) {
                    updateEvent.name = updateEvent.name?.trim() || "";
                }
                if (updateEvent.flyer_image_id !== undefined) {
                    updateEvent.flyer_image_id = updateEvent.flyer_image_id?.trim();
                }
                if (updateEvent.description !== undefined) {
                    updateEvent.description = updateEvent.description?.trim() || "";
                }
                if (updateEvent.geo_area_name !== undefined) {
                    updateEvent.geo_area_name = updateEvent.geo_area_name?.trim() || "";
                }
                if (updateEvent.music_genres !== undefined) {
                    updateEvent.music_genres = updateEvent.music_genres || [];
                }
                if (updateEvent.web_links !== undefined) {
                    updateEvent.web_links = updateEvent.web_links || [];
                }
                if (updateEvent.lineup !== undefined) {
                    updateEvent.lineup = updateEvent.lineup || [];
                }
                if (updateEvent.ticket_tiers !== undefined) {
                    updateEvent.ticket_tiers = updateEvent.ticket_tiers || [];
                }

                // Business logic validations (necessary)
                if (updateEvent.event_times?.start_date && updateEvent.event_times?.end_date) {
                    if (updateEvent.event_times.start_date > updateEvent.event_times.end_date) {
                        errors.push(new ValidationError(
                            `Event at index ${index} has a start date after the end date`
                        ));
                    }
                }

                if (updateEvent.location) {
                    if (updateEvent.location.address !== undefined) {
                        updateEvent.location.address = updateEvent.location.address?.trim() || "";
                    }
                    if (updateEvent.location.city !== undefined) {
                        updateEvent.location.city = updateEvent.location.city?.trim() || "";
                    }
                    if (updateEvent.location.state !== undefined) {
                        updateEvent.location.state = updateEvent.location.state?.trim() || "";
                    }
                    if (updateEvent.location.zip_code !== undefined) {
                        updateEvent.location.zip_code = updateEvent.location.zip_code?.trim() || "";
                    }
                    if (updateEvent.location?.coordinates) {
                        if (!isValidCoordinate(
                            updateEvent.location.coordinates.latitude,
                            updateEvent.location.coordinates.longitude
                        )) {
                            errors.push(new ValidationError(
                                `Event at index ${index} has invalid coordinates`
                            ));
                        }
                    }
                }

                if (updateEvent.ticket_tiers) {
                    updateEvent.ticket_tiers = updateEvent.ticket_tiers.map((tier) => {
                        if (!tier.id) {
                            tier.id = uuidv4();
                        }
                        tier.name = tier.name.trim();
                        tier.description = tier.description.trim();
                        if (tier.price !== null && (tier.price < 0 || !Number.isInteger(tier.price))) {
                            errors.push(new ValidationError(
                                `Event at index ${index} has invalid ticket tier price`
                            ));
                        }
                        return tier;
                    });
                }

                return updateEvent;
            });

            if (errors.length > 0) {
                throw new ServiceError('Validation failed');
            }

            return cleanedEvents;
        };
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
            const cleanedEvent = await this.cleanCreate([eventData]);
            const event = await this.repository.create(cleanedEvent[0]);
            return event;
        } catch {
            throw new ServiceError('Failed to create event');
        }
    }

    async updateEvent(eventId: string, eventData: UpdateEventDTO): Promise<EventDTO> {
        try {
            const cleanedEvent = await this.cleanUpdate([eventData]);
            const event = await this.repository.updateById(eventId, cleanedEvent[0]);
            if (!event) {
                throw new ServiceError('Event not found');
            }
            return event;
        } catch {
            throw new ServiceError('Failed to update event');
        }
    }

    async deleteEvent(eventId: string): Promise<void> {
        try {
            const deleted = await this.repository.deleteById(eventId);
            if (!deleted) {
                throw new ServiceError('Event not found');
            }
        } catch {
            throw new ServiceError('Failed to delete event');
        }
    }

    async updateEventStatus(eventId: string, status: EventStatus): Promise<EventDTO> {
        try {
            const evt = await this.repository.updateById(eventId, { _id: eventId, status });
            if (!evt) {
                throw new ServiceError('Event not found');
            }
            return evt;
        } catch {
            throw new ServiceError('Failed to update event status');
        }
    }
}
