import { EventRepository, eventRepository } from '../repositories/event-repository';
import { Event, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { TicketTier } from '@/infrastructure/mongodb/models/ticket-sale';
import { communityRepository } from '../repositories/community-repository';
import { isValidCoordinate } from '@/lib/longitudeLatitude';
import { ticketSaleRepository } from '../repositories/ticket-sale-repository';
import { userRepository } from '../repositories/user-repository';
import { v4 as uuidv4 } from 'uuid';
import { EventDTO, UpdateEventDTO, SaleDTO, EventStatus } from '../dto/event.dto';
import { TicketSaleDTO } from '../dto/ticket-sale.dto';
import { EventDocumentToDTO } from '@/infrastructure/mongodb/models/event';


export class EventService extends BaseService<EventDTO, UpdateEventDTO, EventDocument, (doc: EventDocument) => EventDTO, EventRepository> {

    constructor() {
        super(Event, eventRepository, EventDocumentToDTO);

        this.cleanCreate = async (createEvents: EventDTO[]): Promise<EventDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedEvents = createEvents.map((createEvent, index) => {
                // Data transformation (necessary)
                createEvent.name = createEvent.name?.trim() || "";
                createEvent.image_url = createEvent.image_url?.trim();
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
                        errors.push(new ValidationError(`Ticket tier prices must be non-negative integers`));
                    }
                    if (tier.capacity !== null && (tier.capacity < 0 || !Number.isInteger(tier.capacity))) {
                        errors.push(new ValidationError(`Ticket tier capacities must be non-negative integers`));
                    }
                    if (tier.capacity === null) {
                        tier.number_remaining = null;
                    } else {
                        tier.number_remaining = tier.capacity;
                    }
                    if (tier.sales_window.duration < 0 || !Number.isInteger(tier.sales_window.duration)) {
                        errors.push(new ValidationError(`Ticket tier sales window duration must be non-negative integers`));
                    }
                    tier.sold = 0;
                    tier.sales_window.timezone = tier.sales_window.timezone.trim();
                    return tier;
                });

                if (createEvent.ticket_tiers.length === 0) {
                    const defaultTier: TicketTier = {
                        id: uuidv4(),
                        name: "",
                        description: "",
                        price: null,
                        capacity: null,
                        number_remaining: null,
                        sold: 0,
                        sales_window: {
                            date: new Date(),
                            duration: Infinity,
                            timezone: "America/Los_Angeles"
                        }
                    }
                    createEvent.ticket_tiers.push(defaultTier);
                }

                //When we first create an event, we don't have any sales
                createEvent.sales = []

                return createEvent;
            });

            // Database validation (necessary)
            try {
                await Promise.all(cleanedEvents.map(async (event, index) => {
                    try {
                        const missingCommunityIds = await communityRepository.missingIds([event.community_id]);
                        if (missingCommunityIds.length > 0) {
                            errors.push(new ValidationError(
                                `Event at index ${index} has an invalid community id`
                            ));
                        }
                        const missingUserIds = await userRepository.missingIds([event.created_by_id]);
                        if (missingUserIds.length > 0) {
                            errors.push(new ValidationError(
                                `Event at index ${index} has an invalid created_by_id`
                            ));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(
                            `Failed to validate community for event ${event.id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                        ));
                    }
                    if (event.sales) {
                        await Promise.all(event.sales.map(async (sale) => {
                            try {
                                const missingSaleIds = await ticketSaleRepository.missingIds([sale.ticket_sale_id]);
                                if (missingSaleIds.length > 0) {
                                    errors.push(new ValidationError(
                                        `Sale with id ${sale.ticket_sale_id} has an invalid sale id`
                                    ));
                                }
                            } catch (error) {
                                errors.push(new ValidationError(
                                    `Failed to validate sale for event ${event.id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                                ));
                            }
                            try {
                                const missingUserIds = await userRepository.missingIds([sale.user_id]);
                                if (missingUserIds.length > 0) {
                                    errors.push(new ValidationError(
                                        `Sale with id ${sale.ticket_sale_id} has an invalid user id ${sale.user_id}`
                                    ));
                                }
                            } catch (error) {
                                errors.push(new ValidationError(
                                    `Failed to validate user for event ${event.id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                                ));
                            }
                        }));
                    }
                }));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate communities: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate communities: Unknown error'));
                }
            }

            if (errors.length > 0) {
                throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
            }
            return cleanedEvents;
        }

        this.cleanUpdate = async (updateEvents: UpdateEventDTO[]): Promise<UpdateEventDTO[]> => {
            const errors: ValidationError[] = [];

            const cleanedUpdateEvents = updateEvents.map((updateEvent, index) => {
                if (updateEvent.name) {
                    updateEvent.name = updateEvent.name.trim();
                }
                if ('image_url' in updateEvent) {
                    updateEvent.image_url = updateEvent.image_url?.trim();
                }
                if (updateEvent.description) {
                    updateEvent.description = updateEvent.description.trim();
                }
                if (updateEvent.geo_area_name) {
                    updateEvent.geo_area_name = updateEvent.geo_area_name.trim();
                }
                if (updateEvent.event_times) {
                    if (updateEvent.event_times.start_date && updateEvent.event_times.end_date) {
                        if (updateEvent.event_times.start_date > updateEvent.event_times.end_date) {
                            errors.push(new ValidationError(`Event at index ${index} has a start date after the end date`));
                        }
                    } else if (updateEvent.event_times.start_date || updateEvent.event_times.end_date) {
                        errors.push(new ValidationError(`Event at index ${index} has an incomplete event time. Include both start and end dates.`));
                    }
                    if (updateEvent.event_times.timezone) {
                        updateEvent.event_times.timezone = updateEvent.event_times.timezone.trim();
                    }
                }
                if (updateEvent.location) {
                    updateEvent.location.address = updateEvent.location.address?.trim() || "";
                    updateEvent.location.city = updateEvent.location.city?.trim() || "";
                    updateEvent.location.state = updateEvent.location.state?.trim() || "";
                    updateEvent.location.zip_code = updateEvent.location.zip_code?.trim() || "";
                    if (updateEvent.location.coordinates) {
                        if (!isValidCoordinate(
                            updateEvent.location.coordinates.latitude,
                            updateEvent.location.coordinates.longitude
                        )) {
                            errors.push(new ValidationError(`Event at index ${index} has invalid coordinates`));
                        }
                    }
                }
                return updateEvent;
            });

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedUpdateEvents;
        }
    }

    /**
     * Search for events by name
     * @param searchText - The text to search for in name and description
     * @param communityId - The optional ID of the community to search for the event by
     * @returns The event found
     */
    async findByText(searchText: string, communityId?: string) {
        return eventRepository.findByNameOrDescription(searchText, communityId);
    }

    /**
     * Get all events for a community
     * @param communityId - The ID of the community to get events for
     * @returns The events found
     */
    async getCommunityEvents(communityId: string): Promise<EventDTO[]> {
        return eventRepository.findByCommunity(communityId);
    }

    /**
     * Add Event Ticket Tier
     * @param eventId - The ID of the event to add the ticket tier to
     * @param ticketTier - The new ticket tier for the event
     * @returns The updated event
     */
    async addEventTicketTiers(eventId: string, ticketTiers: TicketTier[]): Promise<EventDTO | null> {

        const errors: ValidationError[] = [];

        const event = await eventRepository.findById(eventId);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        const validTierIds = event.ticket_tiers?.map(tier => tier.id) ?? [];

        ticketTiers.forEach(tier => {
            // Generate a unique ID for the ticket tier
            tier.id = uuidv4();
            while (validTierIds.includes(tier.id)) {
                tier.id = uuidv4();
            }

            // Validate the ticket tier name
            tier.name = tier.name.trim();

            // Validate the ticket tier description
            tier.description = tier.description.trim();

            // Validate the ticket tier price is a non-negative integer
            if (tier.price && (tier.price < 0 || !Number.isInteger(tier.price))) {
                errors.push(new ValidationError(`Ticket tier prices must be non-negative integers`));
            }

            // Since this is a new ticket tier, we make sure capacity is a non-negative integer and set number_remaining to capacity
            // or if null capacity, we set the number_remaining to null as well to indicate unlimited capacity
            if (tier.capacity && (tier.capacity < 0 || !Number.isInteger(tier.capacity))) {
                errors.push(new ValidationError(`Ticket tier capacities must be non-negative integers`));
            }
            if (tier.capacity === null) {
                tier.number_remaining = null;
            } else {
                tier.number_remaining = tier.capacity
            }
            tier.sold = 0;

            if (tier.sales_window.duration < 0 || !Number.isInteger(tier.sales_window.duration)) {
                errors.push(new ValidationError(`Ticket tier sales window duration must be non-negative integers`));
            }
            tier.sales_window.timezone = tier.sales_window.timezone.trim();
            validTierIds.push(tier.id);
            return tier;
        });

        if (errors.length > 0) {
            throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
        }

        event.ticket_tiers = [...(event.ticket_tiers ?? []), ...ticketTiers];
        const updatedEvent = await eventRepository.updateById(event.id, {
            id: event.id,
            ticket_tiers: event.ticket_tiers
        } as UpdateEventDTO);

        return updatedEvent;
    }

    /**
     * Remove Event Ticket Tier
     * @param eventId - The ID of the event to remove the ticket tier from
     * @param ticketTierIds - The IDs of the ticket tiers to remove
     * @returns The updated event
     */
    async removeEventTicketTiers(eventId: string, ticketTierIds: string[]): Promise<EventDTO | null> {
        const event = await eventRepository.findById(eventId);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        const errors: ValidationError[] = [];
        event.ticket_tiers?.filter(tier => ticketTierIds.includes(tier.id)).forEach(tier => {
            if (tier.sold > 0) {
                errors.push(new ValidationError(`Ticket tier ${tier.id} has ${tier.sold} sales and cannot be deleted`));
            }
        });
        if (errors.length > 0) {
            throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
        }
        event.ticket_tiers = event.ticket_tiers?.filter(tier => !ticketTierIds.includes(tier.id));
        const updatedEvent = await eventRepository.updateById(event.id, {
            id: event.id,
            ticket_tiers: event.ticket_tiers
        } as UpdateEventDTO);
        return updatedEvent;
    }

    /**
     * Update Event Ticket Tier
     * @param eventId - The ID of the event to update the ticket tier for
     * @param ticketTierId - The ID of the ticket tier to update
     * @param ticketTier - The updated ticket tier
     * @returns The updated event
     */
    async updateEventTicketTier(eventId: string, ticketTierId: string, ticketTier: TicketTier): Promise<EventDTO> {
        const errors: ValidationError[] = [];
        const event = await eventRepository.findById(eventId);
        if (!event) {
            throw new ValidationError(`Event ${eventId} not found`);
        }


        const updateTier = event.ticket_tiers?.find(tier => tier.id === ticketTierId);
        const otherTicketTiers = event.ticket_tiers?.filter(tier => tier.id !== ticketTierId);

        if (!updateTier) {
            throw new ValidationError(`Ticket tier ${ticketTierId} for event ${eventId} not found`);
        }

        // Validate the ticket tier name
        updateTier.name = ticketTier.name.trim();

        // Validate the ticket tier description
        updateTier.description = ticketTier.description.trim();

        // Validate the ticket tier price is a non-negative integer
        if (ticketTier.price && (ticketTier.price < 0 || !Number.isInteger(ticketTier.price))) {
            errors.push(new ValidationError(`Ticket tier prices must be non-negative integers`));
        } else {
            updateTier.price = ticketTier.price;
        }

        updateTier.sold = ticketTier.sold;

        if (ticketTier.capacity && (ticketTier.capacity < 0 || !Number.isInteger(ticketTier.capacity) || ticketTier.capacity < updateTier.sold)) {
            errors.push(new ValidationError(`Ticket tier capacities must be non-negative integers and cannot be less than the number of tickets already sold`));
        } else {
            updateTier.capacity = ticketTier.capacity;
        }

        if (updateTier.capacity === null) {
            updateTier.number_remaining = null;
        } else {
            updateTier.number_remaining = updateTier.capacity - updateTier.sold;
        }

        if (ticketTier.sales_window.duration < 0 || !Number.isInteger(ticketTier.sales_window.duration)) {
            errors.push(new ValidationError(`Ticket tier sales window duration must be non-negative integers`));
        }
        updateTier.sales_window.timezone = ticketTier.sales_window.timezone.trim();

        if (errors.length > 0) {
            throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
        }


        const updatedEvent = await this.repository.updateById(event.id, {
            id: event.id,
            ticket_tiers: [updateTier, ...(otherTicketTiers ?? [])]
        } as UpdateEventDTO);
        if (!updatedEvent) {
            throw new ValidationError(`Failed to update event ${eventId}`);
        }
        return updatedEvent;
    }
    /**
     * Add Ticket Sales to Event
     * @param eventId - The ID of the event to add the ticket sales to
     * @param ticketSales - The ticket sales to add to the event
     * @returns The updated event
     */
    async addTicketSales(eventId: string, ticketSales: TicketSaleDTO[]): Promise<EventDTO> {
        const event = await eventRepository.findById(eventId);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        event.sales = event.sales ?? [];
        event.sales.push(...ticketSales.map(sale => ({
            ticket_sale_id: sale.id.toString(),
            user_id: sale.user_id.toString(),
            status: sale.status,
            ticket_tier_id: sale.ticket_tier_id
        } as SaleDTO)));
        ticketSales.forEach(sale => {
            const ticketTier = event.ticket_tiers?.find(tier => tier.id === sale.ticket_tier_id);
            if (ticketTier) {
                if (ticketTier.number_remaining !== null) {
                    ticketTier.number_remaining -= 1;
                }
                ticketTier.sold += 1;
            }
        });
        await eventRepository.updateById(event.id, {
            id: event.id,
            sales: event.sales,
            ticket_tiers: event.ticket_tiers
        } as UpdateEventDTO);
        return event;
    }

    /**
     * Set the status of an event
     * @param id - The id of the event to set the status of
     * @param status - The status to set the event to
     * @returns The updated event
     */
    async setEventStatus(id: string, status: EventStatus): Promise<EventDTO> {
        const updateEvent: UpdateEventDTO = {
            id: id,
            status: status
        }
        const event = await this.updateItems([updateEvent]);
        return event[0];
    }


    /**
     * Delete an event
     * @param id - The id of the event to delete
     * @returns The deleted event
     */
    async deleteItem(id: string): Promise<EventDTO> {
        throw new ServiceError(`Events cannot be deleted. Change the status instead by the ${id}.`);
    }
}