import { TicketSaleDocument, TicketSaleStatus } from "@/infrastructure/mongodb/models/ticket-sale";
import { BaseDTO } from "./base-dto";

export interface TicketSaleDTO extends BaseDTO {
    user_id: string;
    event_id: string;
    ticket_tier_id: string;
    status: TicketSaleStatus;
    purchase_info: {
        stripe_id: string;
        purchase_date: number;
    }
    price: number;
}

export interface UpdateTicketSaleDTO extends Partial<Omit<TicketSaleDTO, 'id' | 'user_id' | 'event_id' | 'ticket_tier_id' | 'purchase_info' | 'price' >> {
    id: string;
}

export const TicketSaleDocumentToDTO = (ticketSale: TicketSaleDocument): TicketSaleDTO => {
    return {
        id: ticketSale.id,
        user_id: ticketSale.user_id.toString(),
        event_id: ticketSale.event_id.toString(),
        ticket_tier_id: ticketSale.ticket_tier_id,
        status: ticketSale.status,
        purchase_info: ticketSale.purchase_info,
        price: ticketSale.price,
    }
}