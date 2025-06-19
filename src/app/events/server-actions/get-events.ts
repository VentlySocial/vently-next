"use server"

import { eventService } from "@/dal";
import { EventDto } from "@/infrastructure/mongodb/dtos/event.dto";


export async function getEventsAction() {


    const events = await eventService.getItems() 
    
    
    const jsonData: EventDto[] = events.map(event => ({
        id: event.id.toString(),
        community_id: event.community_id.toString(),
        name: event.name,
        image_url: event.image_url,
        description: event.description,
        event_times: event.event_times,
        status: event.status,
        location: event.location,
        ticket_tiers: event.ticket_tiers
    }))

    return jsonData
}