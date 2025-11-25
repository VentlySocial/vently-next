"use server"

import { revalidatePath } from "next/cache"
import { eventService } from "@/dal/services/event-service"
import { EventDTO, TicketingType, EventStatus, MusicGenres } from "@/dal/dto/event.dto"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session/web-session"
import { generateImage } from "@/infrastructure/openai/image-gen"
import { generateSignedUploadRequest } from "@/infrastructure/aws/image-upload"
import { v4 as uuidv4 } from 'uuid';
import { setTimeout } from "timers/promises";
import { generateEventPop } from "@/infrastructure/openai/event-pop"
import { sanitizeForDatabase } from "@/lib/text-sanitization"
import { selectEmoji } from "@/infrastructure/openai/emoji-gen";
import { createChannel } from "@/infrastructure/streamchat/chatService"

export interface DevCreateEventFormData {
    name: string
    genres: string
    start_date: string
    flyer_image_id: string
    ticket_url: string
    location: string
    primary_color: string
}

export async function getEvents() {
    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin) {
        throw new Error('User does not have access to this action');
    }

    return await eventService.getAllUpcomingActiveEvents()
}

export async function createEvent(formData: DevCreateEventFormData) {
    try {
        const session = await getSession()

        if (!session) {
            redirect('/dev/login')
        }

        if (!session.isVentlyAdmin) {
            throw new Error('User does not have access to this action');
        }

        const genres_strings = formData.genres
        const genres = genres_strings.split(',').map(genre => sanitizeForDatabase(genre.trim()) as MusicGenres)

        const emoji = (await selectEmoji(sanitizeForDatabase(formData.name, 50))) || '🎯';

        const eventData: EventDTO = {
            name: sanitizeForDatabase(formData.name, 50),
            description: sanitizeForDatabase("Imported event", 500),
            flyer_image_id: sanitizeForDatabase(formData.flyer_image_id),
            event_times: {
                start_date: new Date(formData.start_date),
                timezone: sanitizeForDatabase("PST"),
            },
            location: {
                name: sanitizeForDatabase(formData.location, 50),
                address: sanitizeForDatabase("123 main street", 100),
                city: 'Unknown',
                state: 'Unknown',
                zip_code: '00000',
                coordinates: {
                    latitude: 120,
                    longitude: 120,
                },
            },
            organization_id: session!.currentHostOrganizationId!,
            created_by_id: session!.userId!,
            is_event_series: false,
            is_scrapped: true,
            music_genres: genres,
            web_links: [],
            ticketing_type: TicketingType.THIRD_PARTY,
            geo_area_name: sanitizeForDatabase('San Francisco'),
            status: EventStatus.ACTIVE,
            third_party_ticketing_details: {
                provider_name: sanitizeForDatabase("Other"),
                event_page_url: sanitizeForDatabase(formData.ticket_url),
            },
            primary_color: sanitizeForDatabase(formData.primary_color),
            emoji: emoji,
        };

        await eventService.createEvent(eventData)

        revalidatePath('/dev/events')
        revalidatePath('/')

        return { success: true }
    } catch (error) {
        console.error('Error creating event:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to create event' }
    }
}

export async function deleteEvent(eventId: string) {
    try {
        if (!eventId) {
            throw new Error('Event ID is required')
        }

        await eventService.updateEvent(eventId, {
            status: EventStatus.DELETED,
        })

        revalidatePath('/dev/events')
        revalidatePath('/')

        return { success: true }
    } catch (error) {
        console.error('Error deleting event:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to delete event' }
    }
}

export async function getImage(prompt: string) : Promise<string | null> {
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

    await setTimeout(10000)

    if (response.ok) {
        return imageUrl.imageId
    }
    return null
}

export async function addEmojis() {
    const session = await getSession()
    if (!session) {
        throw new Error('User not authenticated');
    }
    if (!session.isVentlyAdmin) {
        throw new Error('User does not have access to this action');
    }

    const events = await eventService.getAllUpcomingActiveEvents()
    for (const event of events) {
        const emoji = (await selectEmoji(event.name)) || '🎯';
        await eventService.updateEvent(event.id!, {
            emoji: emoji,
        });
        await createChannel(event.id!, event.created_by_id, event.name, event.event_times.start_date, emoji);
    }
    revalidatePath('/dev/events')
    revalidatePath('/')
    return { success: true }
}

export async function processImageUrl(imageUrl: string) {
    let imageId: string | null = null
    try {
        const response = await fetch(imageUrl)
        if (!response.ok) return null
        const arrayBuffer = await response.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)
        imageId = await uploadImage(buffer)
    } catch (error) {
        console.error('Error processing image URL:', error)
        return null
    }
    if (imageId) {
        return imageId;
    }
    return null;
}

export async function parseTicketingUrl(url: string) {
    const eventDetails = await generateEventPop(url);

    if (eventDetails) {
        const imageId = await processImageUrl(eventDetails.image_url);
        if (imageId) {
            eventDetails.image_url = imageId;
        } else {
            const imageId = await getImage(`Create a ${eventDetails.genres} nightlife flyer for an event in San Francisco named ${eventDetails.name} on ${eventDetails.start_date} at ${eventDetails.venue_name}.`)
            if (imageId) {
                eventDetails.image_url = imageId;
            }
        }
        return eventDetails;
    }
    return null;
}