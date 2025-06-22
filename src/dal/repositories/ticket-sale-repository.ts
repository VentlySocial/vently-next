import { TicketSale } from '@/infrastructure/mongodb/models/ticket-sale';
import type { TicketSaleDocument } from '@/infrastructure/mongodb/models/ticket-sale';
import { TicketSaleDocumentToDTO, TicketSaleDTOToDocument } from '@/infrastructure/mongodb/models/ticket-sale';
import { BaseRepository } from './base-repository';
import type { TicketSaleDTO } from '@/dal/dto/ticket-sale.dto';
import { TicketSaleStatus } from '@/dal/dto/ticket-sale.dto';
import type { Model } from 'mongoose';

export class TicketSaleRepository extends BaseRepository<TicketSaleDocument, TicketSaleDTO, typeof TicketSaleDocumentToDTO, typeof TicketSaleDTOToDocument> {
    constructor() {
        super(TicketSale as unknown as Model<TicketSaleDocument>, TicketSaleDocumentToDTO, TicketSaleDTOToDocument);
    }

    /**
     * Find ticket sales by event ID
     * @param eventId - The ID of the event
     * @returns Array of ticket sales for the event
     */
    async findByEventId(eventId: string): Promise<TicketSaleDTO[]> {
        await this.ensureConnection();
        return this.find({ event_id: eventId });
    }

    /**
     * Find ticket sales by buyer ID
     * @param buyerId - The ID of the buyer
     * @returns Array of ticket sales for the buyer
     */
    async findByBuyerId(buyerId: string): Promise<TicketSaleDTO[]> {
        await this.ensureConnection();
        return this.find({ buyer_id: buyerId });
    }

    /**
     * Update ticket sale status
     * @param saleId - The ID of the ticket sale to update
     * @param status - The new status
     * @param updateData - Additional data to update
     * @returns Updated ticket sale DTO
     */
    async updateStatus(
        saleId: string, 
        status: typeof TicketSaleStatus[keyof typeof TicketSaleStatus], 
        updateData: Partial<Omit<TicketSaleDTO, 'id' | 'status'>> = {}
    ): Promise<TicketSaleDTO | null> {
        await this.ensureConnection();
        
        const update: any = { 
            ...updateData,
            status,
            updated_at: new Date()
        };

        // Set appropriate timestamp based on status
        if (status === TicketSaleStatus.COMPLETED && !update.processed_at) {
            update.processed_at = new Date();
        } else if (status === TicketSaleStatus.REFUNDED && !update.refunded_at) {
            update.refunded_at = new Date();
        } else if (status === TicketSaleStatus.CANCELLED && !update.cancelled_at) {
            update.cancelled_at = new Date();
        }

        return this.update(saleId, update);
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository();
