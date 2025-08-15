
'use server';

import { revalidatePath } from 'next/cache';
import { eventService } from '@/dal/services/event-service';
import { TicketTier } from '@/dal/dto/event.dto';
import { getSession } from '@/lib/session/web-session';
import { OrganizationRole } from '@/dal/dto/user.dto';

export async function createTicketTier(
  eventId: string,
  ticketTier: TicketTier
) {
  try {

    const session = await getSession();
    if (!session) {
      throw new Error('User not authenticated');
    }

    const event = await eventService.getEventById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
      throw new Error('User does not have access to this event');
    }

    ticketTier.id = crypto.randomUUID();
    ticketTier.sold = 0;

    const tier = await eventService.addTicketTier(eventId, ticketTier);

    revalidatePath(`/events/${eventId}`);
    return { success: true, ticketTier: tier };
  } catch (error) {
    console.error('Error creating ticket tier:', error);
    return { success: false, error: 'Failed to create ticket tier' };
  }
}

export async function updateTicketTier(
  eventId: string,
  ticketTierId: string,
  updates: Partial<Omit<TicketTier, 'id' | 'sold'>>
) {
  try {

    const session = await getSession();
    if (!session) {
      throw new Error('User not authenticated');
    }

    const event = await eventService.getEventById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const ticketTier = await eventService.getTicketTierbyId(event.id!, ticketTierId)
    if (!ticketTier) {
      throw new Error('Ticket tier not found');
    }

    if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
      throw new Error('User does not have access to this event');
    }

    const updatedTier = {
      ...ticketTier,
      ...updates,
    };


    await eventService.updateTicketTier(eventId, ticketTierId, updatedTier);

    revalidatePath(`/events/${eventId}`);
    return { success: true, ticketTier: updatedTier };
  } catch (error) {
    console.error('Error updating ticket tier:', error);
    return { success: false, error: 'Failed to update ticket tier' };
  }
}

export async function deleteTicketTier(eventId: string, ticketTierId: string) {
  try {

    const session = await getSession();
    if (!session) {
      throw new Error('User not authenticated');
    }

    const event = await eventService.getEventById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
      throw new Error('User does not have access to this event');
    }

    await eventService.removeTicketTier(eventId, ticketTierId)

    revalidatePath(`/events/${eventId}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting ticket tier:', error);
    return { success: false, error: 'Failed to delete ticket tier' };
  }
}
