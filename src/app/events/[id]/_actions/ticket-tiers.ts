
'use server';

import { revalidatePath } from 'next/cache';
import { eventService } from '@/dal/services/event-service';
import { TicketTier } from '@/dal/dto/event.dto';

export async function createTicketTier(
  eventId: string,
  ticketTier: TicketTier
) {
  try {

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

    const ticketTier = await eventService.getTicketTierbyId(ticketTierId)
    if (!ticketTier) {
      throw new Error('Ticket tier not found');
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
    await eventService.removeTicketTier(eventId, ticketTierId)

    revalidatePath(`/events/${eventId}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting ticket tier:', error);
    return { success: false, error: 'Failed to delete ticket tier' };
  }
}
