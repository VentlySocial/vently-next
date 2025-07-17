"use server";

import { OrganizationRole } from "@/dal/dto/user.dto";
import { EventStatus } from "@/dal/dto/event.dto";
import { eventService } from "@/dal/services/event-service";
import { getSession } from "@/lib/session";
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


export async function publishEvent(eventId: string): Promise<boolean> {
    const session = await getSession()

    if (!session || !session?.currentHostOrganizationId || !session?.userId) {
        return false
    }

    const event = await eventService.getEventById(eventId)
    if (!event) {
        return false
    }

    const currentRole = session.hostOrganizations.find(org => org.organization_id === event.organization_id)?.role;
    if (!currentRole || (currentRole !== OrganizationRole.ADMIN && currentRole !== OrganizationRole.OWNER)) {
        return false
    }

    event.status = EventStatus.ACTIVE
    await eventService.updateEvent(eventId, event)

    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/`);

    return true
}