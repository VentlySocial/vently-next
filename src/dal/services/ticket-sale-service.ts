import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '@/infrastructure/mongodb/repositories/index';
import mongoose from 'mongoose';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { TicketSale, TicketSaleStatus, TicketSaleDocument } from '@/infrastructure/mongodb/models/ticket-sale';
import { userRepository } from '@/infrastructure/mongodb/repositories/user-repository';
import { validate as uuidValidate } from 'uuid';
import { eventService, userService } from '../index';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';
import { TicketSaleDocumentToDTO, TicketSaleDTO, UpdateTicketSaleDTO } from '../dto/ticket-sale-dto';

export class TicketSaleService extends BaseService<TicketSaleDTO, UpdateTicketSaleDTO, TicketSaleDocument, (doc: TicketSaleDocument) => TicketSaleDTO, TicketSaleRepository> {

    constructor() {
        super(TicketSale, ticketSaleRepository, TicketSaleDocumentToDTO);
        this.cleanCreate = async (createTicketSales: TicketSaleDTO[]): Promise<TicketSaleDTO[]> => {
            const errors: ValidationError[] = [];
            
            // Initial validation and cleaning
            const cleanedTicketSales = createTicketSales.map((ticketSaleDTO, index) => {
                // Trim and validate ticket tier id
                ticketSaleDTO.ticket_tier_id = ticketSaleDTO.ticket_tier_id.trim();
                if (!uuidValidate(ticketSaleDTO.ticket_tier_id)) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid ticket tier id`));
                }
                
                // Trim stripe id
                ticketSaleDTO.purchase_info.stripe_id = ticketSaleDTO.purchase_info.stripe_id.trim();

                // Validate purchase date and price
                if (ticketSaleDTO.purchase_info.purchase_date && 
                    (ticketSaleDTO.purchase_info.purchase_date < 0 || !Number.isInteger(ticketSaleDTO.purchase_info.purchase_date))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid purchase date`));
                }
                if (ticketSaleDTO.price && (ticketSaleDTO.price < 0 || !Number.isInteger(ticketSaleDTO.price))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid price`));
                }
                return ticketSaleDTO;
            });

            // Group by event and user more efficiently
            const eventTicketCounts = new Map<string, Map<string, number>>();
            const userTickets = new Map<string, TicketSaleDTO[]>();
            
            for (const ticketSaleDTO of cleanedTicketSales) {
                // Group by event and ticket tier
                const eventTiers = eventTicketCounts.get(ticketSaleDTO.event_id) ?? new Map<string, number>();
                const currentCount = eventTiers.get(ticketSaleDTO.ticket_tier_id) ?? 0;
                eventTiers.set(ticketSaleDTO.ticket_tier_id, currentCount + 1);
                eventTicketCounts.set(ticketSaleDTO.event_id, eventTiers);
                
                // Group by user
                const userTicketsList = userTickets.get(ticketSaleDTO.user_id) ?? [];
                userTicketsList.push(ticketSaleDTO);
                userTickets.set(ticketSaleDTO.user_id, userTicketsList);
            }

            try {
                // Validate events and users in parallel
                const [events, missingUserIds] = await Promise.all([
                    eventRepository.findByIds(Array.from(eventTicketCounts.keys())),
                    userRepository.missingIds(Array.from(userTickets.keys()))
                ]);

                // Check for missing events
                if (events.length !== eventTicketCounts.size) {
                    const missingEventIds = Array.from(eventTicketCounts.keys())
                        .filter(id => !events.some(event => event.id === id));
                    errors.push(new ValidationError(`Events with ids ${missingEventIds.join(', ')} not found`));
                }

                // Check for missing users
                if (missingUserIds.length > 0) {
                    errors.push(new ValidationError(`Users with ids ${missingUserIds.join(', ')} not found`));
                }

                // Validate ticket tiers and availability
                for (const [eventId, ticketTierCounts] of eventTicketCounts) {
                    const event = events.find(event => event.id === eventId);
                    if (!event) continue;

                    for (const [ticketTierId, quantity] of ticketTierCounts) {
                        const ticketTier = event.ticket_tiers.find(tier => tier.id === ticketTierId);
                        if (!ticketTier) {
                            errors.push(new ValidationError(`Ticket tier id ${ticketTierId} not found on event ${eventId}`));
                        } else if (ticketTier.number_remaining !== null && ticketTier.number_remaining < quantity) {
                            errors.push(new ValidationError(
                                `Ticket tier id ${ticketTierId} has ${quantity} tickets sold, but only ${ticketTier.number_remaining} available on event ${eventId}`
                            ));
                        }
                    }
                }
            } catch (error) {
                errors.push(new ValidationError(
                    `Failed to validate ticket sales: ${error instanceof Error ? error.message : 'Unknown error'}`
                ));
            }

            if (errors.length > 0) {
                throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
            }

            return cleanedTicketSales;
        }

        this.postCreate = async (createdTicketSales: TicketSaleDTO[]): Promise<TicketSaleDTO[]> => {
            //Add the ticket sale to the event and user
            // Group by event and user more efficiently

            const userTickets = new Map<string, TicketSaleDTO[]>();
            const eventTickets = new Map<string, TicketSaleDTO[]>();

            
            for (const ticketSaleDTO of createdTicketSales) {
                // Group by user
                const userTicketsList = userTickets.get(ticketSaleDTO.user_id) ?? [];
                userTicketsList.push(ticketSaleDTO);
                userTickets.set(ticketSaleDTO.user_id, userTicketsList);

                const eventTicketsList = eventTickets.get(ticketSaleDTO.event_id) ?? [];
                eventTicketsList.push(ticketSaleDTO);
                eventTickets.set(ticketSaleDTO.event_id, eventTicketsList);
            }
            
            try {

                const queries = [];
                // First, prepare all the operations without executing them
                const userOperations = Array.from(userTickets.entries()).map(([userId, ticketSales]) => 
                    userService.addPurchase(userId.toString(), ticketSales.map(ticketSale => ticketSale.id.toString()))
                );
                queries.push(...userOperations);
                const eventOperations = Array.from(eventTickets.entries()).map(([eventId, ticketSales]) => 
                    eventService.addTicketSales(eventId.toString(), ticketSales)
                );
                queries.push(...eventOperations);

                

                // Execute all operations in parallel
                await Promise.all(queries);
            } catch (error) {
                throw new ValidationError(`Failed to process ticket sales: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            return Promise.resolve(createdTicketSales);
        }
        this.cleanUpdate = async (updateTicketSales: UpdateTicketSaleDTO[]): Promise<UpdateTicketSaleDTO[]> => {
            
            const errors: ValidationError[] = [];
            updateTicketSales.map(updateTicketSale => {
                if (updateTicketSale.status) {
                    if (!Object.values(TicketSaleStatus).includes(updateTicketSale.status)) {
                        errors.push(new ValidationError('Ticket sale with id ' + updateTicketSale.id + ' has an invalid status'));
                    }
                }
                return updateTicketSale;
            })
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            return updateTicketSales;
        }
    }

    /**
     * Get all ticket sales for an event
     * @param eventId - The ID of the event to get ticket sales for
     * @returns The ticket sales found
     */
    async getEventTicketSales(eventId: string): Promise<TicketSaleDTO[]> {
        return ticketSaleRepository.findByEvent(eventId);
    }

    /**
     * Get all ticket sales for a user
     * @param userId - The ID of the user to get ticket sales for
     * @returns The ticket sales found
     */
    async getUserPurchases(userId: string): Promise<TicketSaleDTO[]> {
        return ticketSaleRepository.findByUser(userId);
    }

    /**
     * Set the status of a ticket sale
     * @param id - The id of the ticket sale to set the status of
     * @param status - The status to set the ticket sale to
     * @returns The updated ticket sale
     */
    async setTicketSaleStatus(id: string, status: TicketSaleStatus): Promise<TicketSaleDTO> {
        const ticketSale = await this.updateItems([{id: id, status: status}]);
        return ticketSale[0];
    }

    /**
     * Delete a ticket sale
     * @param id - The id of the ticket sale to delete
     * @returns The deleted ticket sale
     */
    async deleteItem(id: string): Promise<TicketSaleDTO> {
        throw new ServiceError(`Ticket sales cannot be deleted. Change the status instead by the ${id}.`);
    }
}