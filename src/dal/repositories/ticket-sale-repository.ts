import { TicketSale, TicketSaleDocument } from '@/infrastructure/mongodb/models/ticket-sale';
import { BaseRepository } from './base-repository';
import { TicketSaleDTO, UpdateTicketSaleDTO } from '@/dal/dto/ticket-sale-dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { TicketSaleDocumentToDTO } from '@/infrastructure/mongodb/models/ticket-sale';

export class TicketSaleRepository extends BaseRepository<TicketSaleDocument, TicketSaleDTO, UpdateTicketSaleDTO, typeof TicketSaleDocumentToDTO> {
    constructor() {
        super(TicketSale, TicketSaleDocumentToDTO);
    }

    //READ OPERATIONS
    /**
     * Find ticket sales by user ID (purchaser)
     * @param userId - The ID of the user to find ticket sales by
     * @returns The ticket sales found
     */
    async findByUser(userId: string): Promise<TicketSaleDTO[]> {
        await this.ensureConnection();
        const query = { user_id: toMongooseId(userId) };
        return this.find(query);
    }

    /**
     * Find all ticket sales by event ID
     * @param eventId - The ID of the event to find ticket sales by
     * @returns The ticket sales found
     */
    async findByEvent(eventId: string): Promise<TicketSaleDTO[]> {
        await this.ensureConnection();
        const query = { event_id: toMongooseId(eventId) };
        return this.find(query);
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository(); 