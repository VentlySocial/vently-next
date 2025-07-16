"use server";

import { EventStatus } from "@/dal/dto/event.dto";
import { eventService } from "@/dal/services/event-service";
import { revalidatePath } from "next/cache";

export async function deleteEvent(eventId: string) {
    try {
        await eventService.updateEvent(eventId, {
            status: EventStatus.DELETED,
        })
        revalidatePath(`/events/${eventId}`);
        revalidatePath(`/events`);
        revalidatePath(`/`);
        return { success: true };
    } catch (error) {
        console.error('Error deleting event:', error);
        return { success: false, error: 'Failed to delete event' };
    }
}