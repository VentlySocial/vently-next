"use server"

import { formSchema, FormData } from "../_types/form-data"
import { eventService } from "@/dal/services/event-service";

export async function submitEvent(formData: FormData): Promise<{ success: boolean, data: FormData, errors: Partial<FormData> }> {
    console.log(formData)
    const validatedFields = formSchema.safeParse(formData)

    if (!validatedFields.success) {
        return {
            success: false,
            data: formData,
            errors: validatedFields.error.flatten().fieldErrors as Partial<FormData>
        }
    }

    if (validatedFields.data.id) {
        const event = await eventService.getEventById(validatedFields.data.id)
        if (!event) {
            return {
                success: false,
                data: formData,
                errors: { id: "Event not found" }
            }
        }
        event.id = validatedFields.data.id
        event.name = validatedFields.data.eventName
        event.description = validatedFields.data.eventDescription
        event.event_times.start_date = validatedFields.data.eventDate
        event.location.address = validatedFields.data.location?.address
        event.location.city = validatedFields.data.location?.city
        event.location.state = validatedFields.data.location?.state
        event.location.zip_code = validatedFields.data.location?.zip_code
        event.location.coordinates.latitude = validatedFields.data.location?.coordinates.latitude || 0
        event.location.coordinates.longitude = validatedFields.data.location?.coordinates.longitude || 0
        event.event_times.end_date = validatedFields.data.endTime ? validatedFields.data.endTime : undefined
        event.flyer_image_id = validatedFields.data.flyerImageId

        if (validatedFields.data.id) {
            const response = await eventService.updateEvent(validatedFields.data.id, event)
            validatedFields.data.id = response.id
            return {
                success: true,
                data: validatedFields.data,
                errors: {}
            }
        } else {
            const response = await eventService.createEvent(event)
            validatedFields.data.id = response.id
            return {
                success: true,
                data: validatedFields.data,
                errors: {}
            }
        }
    }

    return {
        success: false,
        data: validatedFields.data,
        errors: {}
    }
}