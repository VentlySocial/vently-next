"use server"

import { createMockData } from "@/infrastructure/mongodb/mock-data/mock-data"
import { redirect } from "next/navigation"
import { getSessionPayloadForPhoneNumber } from "@/lib/auth"
import { getSession, updateSessionWithPayload } from "@/lib/session/web-session"
import { eventService, organizationService } from "@/dal/services"
import { EventDTO, EventStatus, MusicGenres, TicketingType } from "@/dal/dto/event.dto"

export async function createMockDataAction() {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin) {
        throw new Error('User does not have access to this action');
    }

    if (process.env.NODE_ENV !== 'development') {
        return
    }

    await createMockData()

    const payload = await getSessionPayloadForPhoneNumber('+16505564141')
    if (payload) {
        await updateSessionWithPayload(payload)
    }

    redirect('/events')
}

export async function createMockEvent() {

const session = await getSession()

const organization = await organizationService.getVentlyOrganization()

const event: EventDTO = { 
    name: "Sam's Test Event",
    description: `🎉 Welcome to Sam's Test Event! 🎉

Join us for an unforgettable experience filled with excitement, learning, and networking. Whether you're here to meet new friends or discover something new, there's something for everyone! 🤝

✨ Highlights:
- Inspiring speakers and interactive sessions
- Delicious food and drinks 🍕🥤
- Fun activities and giveaways 🎁

Don't miss out on this amazing opportunity. We can't wait to see you there! 🚀

For more details, check your email or contact our team. See you soon! 👋`,
    location: { name: "Sam's Test Event",  address: "123 Main St", city: "San Francisco", state: "CA", zip_code: "94101", coordinates: { latitude: 0, longitude: 0 } },
    organization_id: organization?.id ?? '',
    status: EventStatus.ACTIVE,
    event_times: {
        start_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        timezone: "America/Los_Angeles",
    },
    geo_area_name: "San Francisco",
    music_genres: [MusicGenres.ROCK],
    ticket_tiers: [
        {
            name: "General Admission",
            description: "General admission to the event",
        }
    ],
    is_event_series: false,
    is_scrapped: false,
    ticketing_type: TicketingType.FIRST_PARTY,
    created_by_id: session?.userId ?? '',
    primary_color: "#FFA500",
    flyer_image_id: "2F8c309e27-41d2-4191-afd8-d80ef01f84a3.jpg"
}


    const createdEvent = await eventService.createEvent(event);

    return createdEvent;
}

export async function fixOrganization() {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin) {
        throw new Error('User does not have access to this action');
    }

    if (process.env.NODE_ENV !== 'development') {
        return
    }

    const organization = await organizationService.getVentlyOrganization();

    if (!organization) {
        throw new Error('Organization not found');
    }

    await organizationService.removeStripeIntegrationSettings(organization.id!);

    return organization;
}