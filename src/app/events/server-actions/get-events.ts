"use server"

import { eventService } from "@/dal";

export async function getEventsAction() {

    const events = await eventService.getItems()

    return events
}