"use server"

import { formSchema, EventFormShape } from "../edit/event-form-schema"

    export async function submitForm(formData: EventFormShape) : Promise<{ success: boolean, data: EventFormShape, errors: Partial<EventFormShape> }> {
    const validatedFields = formSchema.safeParse(formData)

    if (!validatedFields.success) {
        return {
            success: false,
            data: formData,
            errors: validatedFields.error.flatten().fieldErrors as Partial<EventFormShape>
        }
    }

    const { eventName, eventDescription, eventDate, eventStartTime, eventEndTime, timezone, address, latitude, longitude } = validatedFields.data

    console.log(eventName, eventDescription, eventDate, eventStartTime, eventEndTime, timezone, address, latitude, longitude)

    return {
        success: true,
        data: validatedFields.data,
        errors: {}
    }
}