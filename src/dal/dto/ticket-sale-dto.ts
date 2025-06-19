import { BaseDTO } from "./base-dto";

export enum TicketSaleStatusDTO {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    INACTIVE = 'inactive',
}

export interface TicketTierDTO {
    id: string;
    name: string;
    description: string;
    //Stored in cents, free if null
    price: number | null;
    //Unlimited capacity if null
    capacity: number | null;
    //Number of tickets remaining, null if unlimited
    number_remaining: number | null;
    sold: number
    sales_window: {
        //Date object will include day and time
        date: Date;
        //Duration in seconds
        duration: number;
        timezone: string;
    };
    //TODO: add coupon logic
}


export interface TicketSaleDTO extends BaseDTO {
    user_id: string;
    event_id: string;
    ticket_tier_id: string;
    status: TicketSaleStatusDTO;
    purchase_info: {
        stripe_id: string;
        purchase_date: number;
    }
    price: number;
}

export interface UpdateTicketSaleDTO extends Partial<Omit<TicketSaleDTO, 'id' | 'user_id' | 'event_id' | 'ticket_tier_id' | 'purchase_info' | 'price' >> {
    id: string;
}