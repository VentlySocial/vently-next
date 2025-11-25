"use server"

import { formSchema, FormData } from "../_types/form-data"
import { eventService } from "@/dal/services/event-service";
import { getSession } from "@/lib/session/web-session";
import { EventDTO, EventSeriesType, EventStatus, TicketingType } from "@/dal/dto/event.dto";
import { OrganizationRole } from "@/dal/dto/user.dto";
import { revalidatePath } from "next/cache";
import { generateImage } from "@/infrastructure/openai/image-gen"
import { generateSignedUploadRequest } from "@/infrastructure/aws/image-upload"
import { v4 as uuidv4 } from "uuid";
import { selectEmoji } from "@/infrastructure/openai/emoji-gen";

export async function submitEvent(formData: FormData): Promise<{ success: boolean, data: FormData, errors: Partial<FormData> }> {

    const session = await getSession()

    if (!session || !session?.currentHostOrganizationId || !session?.userId) {
        return {
            success: false,
            data: formData,
            errors: {}
        }
    }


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

        if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== event.organization_id || !session.hostOrganizations.some(org => org.organization_id === event.organization_id && (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)))) {
            return {
                success: false,
                data: formData,
                errors: { id: "User does not have access to this event" }
            }
        }

        event.id = validatedFields.data.id
        event.name = validatedFields.data.eventName
        event.description = validatedFields.data.eventDescription
        event.event_times.start_date = validatedFields.data.eventDate!
        event.location.address = validatedFields.data.location?.address
        event.location.city = validatedFields.data.location?.city
        event.location.state = validatedFields.data.location?.state
        event.location.zip_code = validatedFields.data.location?.zip_code
        event.location.coordinates.latitude = validatedFields.data.location?.coordinates.latitude || 0
        event.location.coordinates.longitude = validatedFields.data.location?.coordinates.longitude || 0
        event.event_times.timezone = "America/Los_Angeles"
        event.primary_color = validatedFields.data.primaryColor
        event.flyer_image_id = validatedFields.data.flyerImageId
        if (validatedFields.data.ticket_provider === 'third_party') {
            event.third_party_ticketing_details = {
                event_page_url: validatedFields.data.thirdPartyTicketUrl
            }
            event.ticketing_type = TicketingType.THIRD_PARTY
        } else {
            event.third_party_ticketing_details = undefined
            event.ticketing_type = TicketingType.FIRST_PARTY

            if (!event.ticket_tiers) {
                event.ticket_tiers = []
            }

            if (event.ticket_tiers.length === 0) {
                event.ticket_tiers.push({
                    name: "General Admission",
                    description: "General Admission",
                    price: 0,
                    capacity: 0,
                    sold: 0
                })
            }
        }

        const response = await eventService.updateEvent(validatedFields.data.id, event)
        validatedFields.data.id = response.id
        return {
            success: true,
            data: validatedFields.data,
            errors: {}
        }

    } else {
       

        const emoji = (await selectEmoji(validatedFields.data.eventName)) || '🎯';

        const event: EventDTO = {

            organization_id: session.currentHostOrganizationId,
            name: validatedFields.data.eventName,
            flyer_image_id: validatedFields.data.flyerImageId,
            description: validatedFields.data.eventDescription,
            music_genres: [],
            event_times: {
                start_date: validatedFields.data.eventDate!,
                timezone: "America/Los_Angeles"
            },
            status: EventStatus.DRAFT,
            geo_area_name: "San Francisco",
            location: validatedFields.data.location,
            ticket_tiers: [],
            lineup: [],
            ticket_transactions: [],
            promo_codes: [],
            web_links: [],
            is_event_series: validatedFields.data.recurrence_type !== 'one-time' ? true : false,
            is_event_series_parent: validatedFields.data.recurrence_type !== 'one-time' ? true : false,
            event_series_parent_id: undefined,
            is_scrapped: false,
            created_by_id: session?.userId || "",
            featured: validatedFields.data.ticket_provider === 'vently' ? true : false,
            primary_color: validatedFields.data.primaryColor,
            event_series_type: validatedFields.data.recurrence_type === 'weekly' ? EventSeriesType.WEEKLY : validatedFields.data.recurrence_type === 'monthly' ? EventSeriesType.MONTHLY : EventSeriesType.NOT_SERIES,
            event_series_selections: validatedFields.data.recurrence_type === 'weekly' ? validatedFields.data.recurrence_weekdays : validatedFields.data.recurrence_type === 'monthly' ? validatedFields.data.recurrence_month_days : [],
            emoji: emoji,
        }

        if (validatedFields.data.ticket_provider === 'third_party') {
            event.third_party_ticketing_details = {
                event_page_url: validatedFields.data.thirdPartyTicketUrl
            }
            event.ticketing_type = TicketingType.THIRD_PARTY
        } else {
            event.ticketing_type = TicketingType.FIRST_PARTY

            if (event.ticket_tiers && event.ticket_tiers.length === 0) {
                event.ticket_tiers.push({
                    name: "General Admission",
                    description: "General Admission",
                    price: 0,
                    capacity: 0,
                    sold: 0
                })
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

export async function generateFlyerImage(eventTitle: string, eventDate: Date, location: string, description: string) : Promise<string | null> {
    const prompt = `Generate a poster flyer image for this event: 
    Event Title: ${eventTitle}
    Event Date: ${eventDate}
    Location: ${location}
    Description: ${description}

    The flyer should be graphical, fun, colorful, professional, and modern. It should be in a similiar style as a movie poster or convert flyer.
    The image should be in a 3/4 aspect ratio.
    The image should be in a high resolution.
    The image should be in a high quality.
    `
    const imageBuffer = await generateImage(prompt)
    if (imageBuffer) {
        return await uploadImage(imageBuffer)
    }
    return null;
}

export async function uploadImage(imageBuffer: Buffer) {
    const imageId = uuidv4()
    const fileExtension = "jpg"
    const s3Key = `${imageId}.${fileExtension}`
    const imageUrl = await generateSignedUploadRequest({
        fileName: s3Key,
        contentType: "image/jpeg",
        fileSize: imageBuffer.length,
    })

    function readableBufferStream(ab: Buffer) {
        return new ReadableStream({
          start(controller) {
            controller.enqueue(ab)
            controller.close()
          }
        })
      }

    const response = await fetch(imageUrl.url, {
        method: 'PUT',
        body: readableBufferStream(imageBuffer),
        headers: {
            'Content-Type': "image/jpeg",
        },
    })

    if (response.ok) {
        return imageUrl.imageId
    }
    return null
}