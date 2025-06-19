import { EventStatus } from "@/infrastructure/mongodb/models/event";
import { TicketTier } from "@/infrastructure/mongodb/models/ticket-sale";
import { Sale } from "@/infrastructure/mongodb/models/ticket-sale";
import { Location } from "@/infrastructure/mongodb/models/location";
import { EventDocument } from "@/infrastructure/mongodb/models/event";
import { BaseDTO } from "./base-dto";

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
    location: Location;
    ticket_tiers: TicketTier[];
    sales: Sale[];
}

export interface UpdateEventDTO extends Partial<Omit<EventDTO, 'community_id' | 'sales' | 'ticket_tiers'>> {
    id: string;
}

export const EventDocumentToDTO = (event: EventDocument): EventDTO => {
    return {
        id: event.id,
        community_id: event.community_id.toString(),
        name: event.name,
        image_url: event.image_url,
        description: event.description,
        event_times: event.event_times,
        status: event.status,
        location: event.location,
        ticket_tiers: event.ticket_tiers,
        sales: event.sales,
    };
};