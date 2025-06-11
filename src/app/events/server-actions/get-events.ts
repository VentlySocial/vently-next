"use server"

import { eventService } from "@/dal";
import { EventStatus } from "@/infrastructure/mongodb/models/event";
import { Location } from "@/infrastructure/mongodb/models/location";


export interface clientEvent {
    id: string
    name: string
    image_url: string | null
    description: string  
    event_times: {
        //Date object will include day and time
        start_date: Date;
        end_date: Date;
        timezone: string;
    };
    status: EventStatus;
    location: Location;
}

export async function getEventsAction() {


    const events = await eventService.getItems()    // Convert Mongoose documents to plain JSON objects
    
    
    const jsonData: clientEvent[] = events.map(event => ({
        id: event.id,
        name: event.name,
        image_url: event.image_url,
        description: event.description,
        event_times: event.event_times,
        status: event.status,
        location: event.location,
    }))

    return jsonData
}