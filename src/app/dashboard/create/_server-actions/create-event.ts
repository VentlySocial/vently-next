'use server'

import { eventService } from "@/dal/services"

export async function createEvent(formData: FormData) {
    const events = await eventService.getItems();
    console.log("formData", formData);
    console.log("events", events);
}
