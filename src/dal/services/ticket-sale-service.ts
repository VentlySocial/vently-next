import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '@/infrastructure/mongodb/repositories/index';
import mongoose from 'mongoose';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { TicketSale, TicketSaleStatus, UpdateTicketSale, TicketSaleDocument } from '@/infrastructure/mongodb/models/ticket-sale';
import { userRepository } from '@/infrastructure/mongodb/repositories/user-repository';
import { validate as uuidValidate } from 'uuid';
import { eventService, userService } from '../index';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class TicketSaleService extends BaseService<TicketSaleDocument, UpdateTicketSale, TicketSaleRepository> {

    constructor() {
        super(TicketSale, ticketSaleRepository);
        this.cleanCreate = async (createTicketSales: TicketSaleDocument[]): Promise<TicketSaleDocument[]> => {
            const errors: ValidationError[] = [];
            
            // Initial validation and cleaning
            const cleanedTicketSales = createTicketSales.map((ticketSale, index) => {
                // Trim and validate ticket tier id
                ticketSale.ticket_tier_id = ticketSale.ticket_tier_id.trim();
                if (!uuidValidate(ticketSale.ticket_tier_id)) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid ticket tier id`));
                }
                
                // Trim stripe id
                ticketSale.purchase_info.stripe_id = ticketSale.purchase_info.stripe_id.trim();

                // Validate purchase date and price
                if (ticketSale.purchase_info.purchase_date && 
                    (ticketSale.purchase_info.purchase_date < 0 || !Number.isInteger(ticketSale.purchase_info.purchase_date))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid purchase date`));
                }
                if (ticketSale.price && (ticketSale.price < 0 || !Number.isInteger(ticketSale.price))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid price`));
                }
                return ticketSale;
            });

            // Group by event and user more efficiently
            const eventTicketCounts = new Map<mongoose.Types.ObjectId, Map<string, number>>();
            const userTickets = new Map<mongoose.Types.ObjectId, TicketSaleDocument[]>();
            
            for (const ticketSale of cleanedTicketSales) {
                // Group by event and ticket tier
                const eventTiers = eventTicketCounts.get(ticketSale.event_id) ?? new Map<string, number>();
                const currentCount = eventTiers.get(ticketSale.ticket_tier_id) ?? 0;
                eventTiers.set(ticketSale.ticket_tier_id, currentCount + 1);
                eventTicketCounts.set(ticketSale.event_id, eventTiers);
                
                // Group by user
                const userTicketsList = userTickets.get(ticketSale.user_id) ?? [];
                userTicketsList.push(ticketSale);
                userTickets.set(ticketSale.user_id, userTicketsList);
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

        this.postCreate = async (createdTicketSales: TicketSaleDocument[]): Promise<TicketSaleDocument[]> => {
            //Add the ticket sale to the event and user
            // Group by event and user more efficiently

            const userTickets = new Map<string, TicketSaleDocument[]>();
            const eventTickets = new Map<string, TicketSaleDocument[]>();

            
            for (const ticketSale of createdTicketSales) {
                // Group by user
                const userTicketsList = userTickets.get(ticketSale.user_id.toString()) ?? [];
                userTicketsList.push(ticketSale);
                userTickets.set(ticketSale.user_id.toString(), userTicketsList);

                const eventTicketsList = eventTickets.get(ticketSale.event_id.toString()) ?? [];
                eventTicketsList.push(ticketSale);
                eventTickets.set(ticketSale.event_id.toString(), eventTicketsList);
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
        this.cleanUpdate = async (updateTicketSales: UpdateTicketSale[]): Promise<UpdateTicketSale[]> => {
            
            const errors: ValidationError[] = [];
            updateTicketSales.map(updateTicketSale => {
                if (updateTicketSale.status) {
                    if (!Object.values(TicketSaleStatus).includes(updateTicketSale.status)) {
                        errors.push(new ValidationError('Ticket sale with id ' + updateTicketSale._id + ' has an invalid status'));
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
    async getEventTicketSales(eventId: string): Promise<TicketSaleDocument[]> {
        return ticketSaleRepository.findByEvent(new mongoose.Types.ObjectId(eventId));
    }

    /**
     * Get all ticket sales for a user
     * @param userId - The ID of the user to get ticket sales for
     * @returns The ticket sales found
     */
    async getUserPurchases(userId: string): Promise<TicketSaleDocument[]> {
        return ticketSaleRepository.findByUser(new mongoose.Types.ObjectId(userId));
    }

    /**
     * Set the status of a ticket sale
     * @param id - The id of the ticket sale to set the status of
     * @param status - The status to set the ticket sale to
     * @returns The updated ticket sale
     */
    async setTicketSaleStatus(id: string, status: TicketSaleStatus): Promise<TicketSaleDocument> {
        const ticketSale = await this.updateItems([{_id: toMongooseId(id), status}]);
        return ticketSale[0];
    }

    /**
     * Delete a ticket sale
     * @param id - The id of the ticket sale to delete
     * @returns The deleted ticket sale
     */
    async deleteItem(id: string): Promise<TicketSaleDocument> {
        throw new ServiceError(`Ticket sales cannot be deleted. Change the status instead by the ${id}.`);
    }
}