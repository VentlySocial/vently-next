import mongoose from 'mongoose';
import { TicketSale, TicketSaleDocument, UpdateTicketSale } from '@/infrastructure/mongodb/models/ticket-sale';
import { BaseRepository } from './base-repository';

export class TicketSaleRepository extends BaseRepository<TicketSaleDocument, UpdateTicketSale> {
    constructor() {
        super(TicketSale);
    }

    //READ OPERATIONS
    /**
     * Find ticket sales by user ID (purchaser)
     * @param userId - The ID of the user to find ticket sales by
     * @returns The ticket sales found
     */
    async findByUser(userId: mongoose.Types.ObjectId): Promise<TicketSaleDocument[]> {
        await this.ensureConnection();
        const query = { user_id: userId };
        return this.find(query);
    }

    /**
     * Find all ticket sales by event ID
     * @param eventId - The ID of the event to find ticket sales by
     * @returns The ticket sales found
     */
    async findByEvent(eventId: mongoose.Types.ObjectId): Promise<TicketSaleDocument[]> {
        await this.ensureConnection();
        const query = { event_id: eventId };
        return this.find(query);
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository(); 