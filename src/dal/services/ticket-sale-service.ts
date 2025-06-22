import type { TicketSaleDTO, CreateTicketSaleDTO, UpdateTicketSaleDTO, TicketSaleItemDTO } from '@/dal/dto/ticket-sale.dto';
import { TicketSaleStatus } from '@/dal/dto/ticket-sale.dto';
import { ticketSaleRepository } from '@/dal/repositories/ticket-sale-repository';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { TicketSale, TicketSaleDocument, TicketSaleDocumentToDTO, TicketSaleDTOToDocument } from '@/infrastructure/mongodb/models/ticket-sale';

export class TicketSaleService extends BaseService<TicketSaleDTO, TicketSaleDocument, typeof TicketSaleDocumentToDTO, typeof TicketSaleDTOToDocument, typeof ticketSaleRepository> {
    constructor() {
        super(TicketSale, ticketSaleRepository, TicketSaleDocumentToDTO, TicketSaleDTOToDocument);
    }
    /**
     * Create a new ticket sale
     * @param data - Ticket sale data
     * @returns The created ticket sale
     */
    async createTicketSale(data: CreateTicketSaleDTO): Promise<TicketSaleDTO> {
        try {
            // Add default names to items and calculate total amount
            const itemsWithNames: TicketSaleItemDTO[] = data.items.map(item => ({
                ticket_tier_id: item.ticket_tier_id,
                quantity: item.quantity,
                unit_price: item.unit_price,
                name: `Ticket Tier ${item.ticket_tier_id}` // Default name
            }));
            
            const total_amount = itemsWithNames.reduce(
                (sum, item) => sum + (item.unit_price * item.quantity), 0
            );

            // Create the ticket sale with the DTO
            const ticketSale = await this.repository.create({
                ...data,
                items: itemsWithNames,
                total_amount,
                status: TicketSaleStatus.PENDING,
                created_at: new Date(),
                updated_at: new Date()
            });

            return ticketSale;
        } catch (error: any) {
            const message = error.message || 'Failed to create ticket sale';
            throw new ServiceError(`Failed to create ticket sale: ${message}`);
        }
    }

    /**
     * Get a ticket sale by ID
     * @param id - Ticket sale ID
     * @returns The ticket sale if found
     */
    async getTicketSaleById(id: string): Promise<TicketSaleDTO> {
        try {
            const ticketSale = await this.repository.findById(id);
            if (!ticketSale) {
                throw new ServiceError('Ticket sale not found');
            }
            return ticketSale;
        } catch (error: any) {
            const message = error.message || 'Failed to get ticket sale';
            throw new ServiceError(message);
        }
    }

    /**
     * Get all ticket sales for an event
     * @param eventId - Event ID
     * @returns Array of ticket sales for the event
     */
    async getTicketSalesByEvent(eventId: string): Promise<TicketSaleDTO[]> {
        try {
            return await this.repository.findByEventId(eventId);
        } catch (error: any) {
            const message = error.message || 'Failed to get ticket sales by event';
            throw new ServiceError(message);
        }
    }

    /**
     * Get all ticket sales for a buyer
     * @param buyerId - Buyer ID
     * @returns Array of ticket sales for the buyer
     */
    async getTicketSalesByBuyer(buyerId: string): Promise<TicketSaleDTO[]> {
        try {
            return await this.repository.findByBuyerId(buyerId);
        } catch (error: any) {
            const message = error.message || 'Failed to get ticket sales by buyer';
            throw new ServiceError(message);
        }
    }

    /**
     * Update a ticket sale
     * @param id - Ticket sale ID
     * @param data - Data to update
     * @returns The updated ticket sale
     */
    async updateTicketSale(
        id: string,
        data: UpdateTicketSaleDTO
    ): Promise<TicketSaleDTO> {
        try {
            const updated = await this.repository.update(id, data);
            if (!updated) {
                throw new ServiceError('Ticket sale not found');
            }
            return updated;
        } catch (error: any) {
            const message = error.message || 'Failed to update ticket sale';
            throw new ServiceError(message);
        }
    }

    /**
     * Mark a ticket sale as completed
     * @param id - Ticket sale ID
     * @param paymentReference - Payment reference
     * @returns The updated ticket sale
     */
    async completeTicketSale(id: string, paymentReference: string): Promise<TicketSaleDTO> {
        return this.updateTicketSale(id, {
            status: TicketSaleStatus.COMPLETED,
            payment_reference: paymentReference,
            processed_at: new Date()
        });
    }

    /**
     * Mark a ticket sale as refunded
     * @param id - Ticket sale ID
     * @returns The updated ticket sale
     */
    async refundTicketSale(id: string): Promise<TicketSaleDTO> {
        return this.updateTicketSale(id, {
            status: TicketSaleStatus.REFUNDED,
            refunded_at: new Date()
        });
    }

    /**
     * Cancel a ticket sale
     * @param id - Ticket sale ID
     * @returns The updated ticket sale
     */
    async cancelTicketSale(id: string): Promise<TicketSaleDTO> {
        try {
            const ticketSale = await this.getTicketSaleById(id);
            
            if (ticketSale.status === TicketSaleStatus.COMPLETED) {
                throw new ServiceError('Cannot cancel a completed ticket sale');
            }

            return await this.updateTicketSale(id, {
                status: TicketSaleStatus.CANCELLED,
                cancelled_at: new Date()
            });
        } catch (error: any) {
            if (error instanceof ServiceError) throw error;
            const message = error.message || 'Failed to cancel ticket sale';
            throw new ServiceError(message);
        }
    }

    /**
     * Delete a ticket sale
     * @param id - Ticket sale ID
     * @returns True if deleted successfully
     */
    async deleteTicketSale(id: string): Promise<boolean> {
        try {
            const deleted = await this.repository.deleteById(id);
            if (!deleted) {
                throw new ServiceError('Ticket sale not found');
            }
            return true;
        } catch (error: any) {
            const message = error.message || 'Failed to delete ticket sale';
            throw new ServiceError(message);
        }
    }
}