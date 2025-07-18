"use server";

import { OrganizationRole } from "@/dal/dto/user.dto";
import { EventStatus } from "@/dal/dto/event.dto";
import { eventService } from "@/dal/services/event-service";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function deleteEvent(eventId: string) {
    try {
        const session = await getSession();
        if (!session || !session?.currentHostOrganizationId || !session?.userId) {
            throw new Error('User not authenticated');
        }

        const event = await eventService.getEventById(eventId);
        if (!event) {
            throw new Error('Event not found');
        }
        if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
            throw new Error('User does not have access to this event');
        }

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

    if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
        return false
    }

    event.status = EventStatus.ACTIVE
    await eventService.updateEvent(eventId, event)

    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/`);

    return true
}