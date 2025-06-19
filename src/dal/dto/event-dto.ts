import { BaseDTO } from "./base-dto";
import { TicketTierDTO, TicketSaleStatus } from "./ticket-sale-dto";
import { LineupDTO } from "./lineup-dto";

export enum EventStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    INACTIVE = 'inactive',
}

export interface LocationDTO {
    address: string;
    city: string;
    state: string;
    zip_code: string;
    coordinates: {
        latitude: number;
        longitude: number;
    };
}

export interface EventDTO extends BaseDTO {
    community_id: string;
    name: string;
    image_url: string | null;
    description: string;
    event_times: {
        start_date: Date;
        end_date: Date;
        timezone: string;
    };
    status: EventStatus;
    location: LocationDTO;
    ticket_tiers: TicketTierDTO[];
    lineup: LineupDTO[];
    sales: SaleDTO[];
}

export interface SaleDTO {
    ticket_sale_id: string;
    user_id: string;
    status: TicketSaleStatus;
    ticket_tier_id: string;
}

export interface UpdateEventDTO extends Partial<Omit<EventDTO, 'community_id' | 'sales' | 'ticket_tiers' | 'lineup'>> {
    id: string;
}
