"use server"

import { formSchema, EventFormShape } from "../edit/event-form-schema"
import { FormAction, FormState } from "@/types/form-state";

    export async function submitForm(formData: EventFormShape, onSubmit: FormAction, prevState: FormState) : Promise<{ success: boolean, data: EventFormShape, errors: Partial<EventFormShape> }> {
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

    const submitData = new FormData()
    const startDate = new Date(eventDate)
    startDate.setHours(eventStartTime.getHours(), eventStartTime.getMinutes(), 0, 0)

    submitData.append("eventName", eventName)
    submitData.append("eventDescription", eventDescription)
    submitData.append("eventDate", startDate.toISOString())    
    if (eventEndTime) {
    const endDate = new Date(eventDate)
    endDate.setHours(eventEndTime?.getHours() || 0, eventEndTime?.getMinutes() || 0, 0, 0)
        submitData.append("endDate", endDate.toISOString())
    }
    submitData.append("timezone", timezone)
    submitData.append("address", address)
    submitData.append("latitude", latitude.toString())
    submitData.append("longitude", longitude.toString())

    const response = await onSubmit(prevState, submitData)
    console.log(response)

    return {
        success: response.success,
        data: validatedFields.data,
        errors: response?.errors || {}
    }
}