"use server"

import { formSchema, FormData } from "../_types/form-data"
import { eventService } from "@/dal/services/event-service";
import { getSession } from "@/lib/session";
import { EventDTO, EventStatus, TicketingType } from "@/dal/dto/event.dto";
import { OrganizationRole } from "@/dal/dto/user.dto";
import { revalidatePath } from "next/cache";
import { createTZDate } from "@/lib/tz-date";

export async function submitEvent(formData: FormData): Promise<{ success: boolean, data: FormData, errors: Partial<FormData> }> {

    const session = await getSession()

    if (!session || !session?.currentHostOrganizationId || !session?.userId) {
        return {
            success: false,
            data: formData,
            errors: {}
        }
    }


    console.log(formData)

    const validatedFields = formSchema.safeParse(formData)

    if (!validatedFields.success) {
        console.log(validatedFields.error)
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

        if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
            return {
                success: false,
                data: formData,
                errors: { id: "User does not have access to this event" }
            }
        }

        const startDateTime = createTZDate(new Date(
            validatedFields.data.eventDate.getFullYear(),
            validatedFields.data.eventDate.getMonth(),
            validatedFields.data.eventDate.getDate(),
            validatedFields.data.startTime.getHours(),
            validatedFields.data.startTime.getMinutes()
        ), validatedFields.data.timezone)

        let endDateTime = undefined;
        if (validatedFields.data.endTime) {
            if (validatedFields.data.endTime.getTime() > validatedFields.data.startTime.getTime()) {
                endDateTime = createTZDate(new Date(
                    validatedFields.data.eventDate.getFullYear(),
                    validatedFields.data.eventDate.getMonth(),
                    validatedFields.data.eventDate.getDate(),
                    validatedFields.data.endTime?.getHours() || 0,
                    validatedFields.data.endTime?.getMinutes() || 0,
                ), validatedFields.data.timezone)
            } else {
                endDateTime = createTZDate(new Date(
                    validatedFields.data.eventDate.getFullYear(),
                    validatedFields.data.eventDate.getMonth(),
                    validatedFields.data.eventDate.getDate() + 1,
                    validatedFields.data.startTime.getHours(),
                    validatedFields.data.startTime.getMinutes(),
                ), validatedFields.data.timezone)
            }
        }

        event.id = validatedFields.data.id
        event.name = validatedFields.data.eventName
        event.description = validatedFields.data.eventDescription
        event.event_times.start_date = startDateTime.toDate()
        event.location.address = validatedFields.data.location?.address
        event.location.city = validatedFields.data.location?.city
        event.location.state = validatedFields.data.location?.state
        event.location.zip_code = validatedFields.data.location?.zip_code
        event.location.coordinates.latitude = validatedFields.data.location?.coordinates.latitude || 0
        event.location.coordinates.longitude = validatedFields.data.location?.coordinates.longitude || 0
        event.event_times.end_date = endDateTime?.toDate()
        event.flyer_image_id = validatedFields.data.flyerImageId
        event.third_party_ticketing_details = {
            event_page_url: validatedFields.data.thirdPartyTicketUrl
        }

        const response = await eventService.updateEvent(validatedFields.data.id, event)
        validatedFields.data.id = response.id
        return {
            success: true,
            data: validatedFields.data,
            errors: {}
        }

    } else {

        const startDateTime = createTZDate(new Date(
            validatedFields.data.eventDate.getFullYear(),
            validatedFields.data.eventDate.getMonth(),
            validatedFields.data.eventDate.getDate(),
            validatedFields.data.startTime.getHours(),
            validatedFields.data.startTime.getMinutes(),
        ), validatedFields.data.timezone)

        let endDateTime = undefined;
        if (validatedFields.data.endTime) {
            if (createTZDate(validatedFields.data.endTime, validatedFields.data.timezone) > createTZDate(validatedFields.data.startTime, validatedFields.data.timezone)) {
                endDateTime = createTZDate(new Date(
                    validatedFields.data.eventDate.getFullYear(),
                    validatedFields.data.eventDate.getMonth(),
                    validatedFields.data.eventDate.getDate(),
                    validatedFields.data.endTime?.getHours() || 0,
                    validatedFields.data.endTime?.getMinutes() || 0,
                ), validatedFields.data.timezone)
            } else {
                endDateTime = createTZDate(new Date(
                    validatedFields.data.eventDate.getFullYear(),
                    validatedFields.data.eventDate.getMonth(),
                    validatedFields.data.eventDate.getDate() + 1,
                    validatedFields.data.endTime.getHours(),
                    validatedFields.data.endTime.getMinutes(),
                ), validatedFields.data.timezone)
            }
        }

        const event: EventDTO = {

            organization_id: session.currentHostOrganizationId,
            name: validatedFields.data.eventName,
            flyer_image_id: validatedFields.data.flyerImageId,
            description: validatedFields.data.eventDescription,
            music_genres: [],
            ticketing_type: TicketingType.THIRD_PARTY,
            event_times: {
                start_date: startDateTime.toDate(),
                end_date: endDateTime?.toDate(),
                timezone: validatedFields.data.timezone
            },
            status: EventStatus.DRAFT,
            geo_area_name: "San Francisco",
            location: validatedFields.data.location,
            ticket_tiers: [],
            lineup: [],
            ticket_transactions: [],
            promo_codes: [],
            web_links: [],
            is_event_series: false,
            event_series_parent_id: undefined,
            is_scrapped: false,
            created_by_id: session?.userId || "",
            featured: true,
            primary_color: validatedFields.data.primaryColor,
            third_party_ticketing_details: {
                event_page_url: validatedFields.data.thirdPartyTicketUrl
            }
        }

        const response = await eventService.createEvent(event)
        validatedFields.data.id = response.id

        revalidatePath(`/events/${response.id}`);
        revalidatePath(`/events`);
        revalidatePath(`/`);
        revalidatePath(`/e/${response.id}`);


        return {
            success: true,
            data: validatedFields.data,
            errors: {}
        }
    }
}
