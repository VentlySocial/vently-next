import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { EventResponseDTO } from "@/dal/dto/event.dto";

export interface MobileEventResponseDTO {
    id: string;
    name: string;
    start_date: Date;
    location: PhysicalLocation;
    description: string;
    url: string;
}

export function eventToMobileEventResponseDTO(event: EventResponseDTO): MobileEventResponseDTO {
    return {
        id: event.id ?? '',
        name: event.name,
        start_date: event.event_times.start_date,
        location: event.location,
        description: event.description,
        url: event.id ?? "",
    }
}