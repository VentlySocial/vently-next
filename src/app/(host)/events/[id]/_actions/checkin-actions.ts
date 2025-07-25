"use server"

import { ticketsService } from "@/dal/services/tickets-service";
import { revalidatePath } from "next/cache";

export const checkinTickets = async (eventId: string, ticketIds: string[]) => {
    for (const ticketId of ticketIds) {
        await ticketsService.checkInTicket(eventId, ticketId);
    }
    revalidatePath(`/events/${eventId}`);
}

export const checkinTicket = async (eventId: string, ticketId: string) => {
    try {
        await ticketsService.checkInTicket(eventId, ticketId);
        revalidatePath(`/events/${eventId}`);
        return { success: true };
    } catch {
        return { success: false };
    }
}