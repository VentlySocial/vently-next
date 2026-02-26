import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { EventResponseDTO, TicketingType } from "@/dal/dto/event.dto";
import { attendeeService } from "@/dal/services/attendee-service";
import { userService } from "@/dal/services/user-service";
import { organizationService } from "@/dal/services/organization-service";
import { config } from "@/configs/config";

export interface MobileAttendeeResponseDTO {
    attendee_id: string;
    user_id?: string;
    name?: string;
    photo_id?: string;
}

export interface MobileEventResponseDTO {
    id: string;
    name: string;
    start_date: Date;
    location: PhysicalLocation;
    description: string;
    url: string;
    attendees: MobileAttendeeResponseDTO[];
    organization_name?: string;
    organization_photo_id?: string;
    ticketing_url?: string;
    is_free: boolean;
    emoji: string;
    is_attending: boolean;
}

export async function eventToMobileEventResponseDTO(event: EventResponseDTO, userId?: string): Promise<MobileEventResponseDTO> {
    const attendees: MobileAttendeeResponseDTO[] = [];
    let isAttending = false;
    
    if (event.id) {
        // For third-party ticketing events, use rsvps field instead of attendees
        if (event.ticketing_type === TicketingType.THIRD_PARTY) {
            if (event.rsvps && event.rsvps.length > 0) {
                for (const rsvpUserId of event.rsvps) {
                    if (!rsvpUserId) continue;
                    
                    const userInfo = await userService.getNameAndPhotoForUser(rsvpUserId);
                    
                    // Check if this RSVP is the current user
                    if (userId && rsvpUserId === userId) {
                        isAttending = true;
                    }
                    
                    const attendeeResponse: MobileAttendeeResponseDTO = {
                        attendee_id: '', // No attendee_id for RSVPs
                        user_id: rsvpUserId,
                        name: userInfo?.name,
                        photo_id: userInfo?.photo || undefined,
                    };
                    
                    attendees.push(attendeeResponse);
                }
            }
            // For third-party events, isAttending is determined by rsvps array
            // If rsvps is empty or undefined, isAttending remains false
        } else {
            // For first-party or no-ticketing events, use attendees as before
            const eventAttendees = await attendeeService.getAttendeesByEvent(event.id);
            
            for (const attendee of eventAttendees) {
                let userInfo;
                if (attendee.user_id) {
                    userInfo = await userService.getNameAndPhotoForUser(attendee.user_id);
                    
                    // Check if this attendee is the current user
                    if (userId && attendee.user_id === userId) {
                        isAttending = true;
                    }
                }
                
                const attendeeResponse: MobileAttendeeResponseDTO = {
                    attendee_id: attendee.id ?? '',
                    user_id: attendee.user_id,
                    name: userInfo?.name,
                    photo_id: userInfo?.photo || undefined,
                };
                
                attendees.push(attendeeResponse);
            }
        }
    }

    let organization;
    if (event.organization_id) {
        organization = await organizationService.getOrganizationById(event.organization_id);
    }

    // Determine ticketing URL
    let ticketingUrl: string | undefined;
    if (event.ticketing_type === TicketingType.THIRD_PARTY) {
        ticketingUrl = event.third_party_ticketing_details?.event_page_url;
    } else if (event.ticketing_type === TicketingType.FIRST_PARTY && event.id) {
        const baseUrl = config.debug.env === "dev" ? 'https://dev.vently.com' : 'https://www.vently.com';
        ticketingUrl = `${baseUrl}/e/${event.id}`;
    } else if (event.id && (!event.ticketing_type || event.ticketing_type === TicketingType.NONE)) {
        const baseUrl = config.debug.env === "dev" ? 'https://dev.vently.com' : 'https://www.vently.com';
        ticketingUrl = `${baseUrl}/e/${event.id}`;
    }

    // Determine if event is free
    let isFree = false;
    if (event.ticketing_type === TicketingType.NONE || !event.ticketing_type) {
        isFree = true;
    } else if (event.ticketing_type === TicketingType.THIRD_PARTY) {
        // For third-party, check if min_price is 0
        isFree = (event.third_party_ticketing_details?.min_price ?? 0) === 0;
    } else if (event.ticketing_type === TicketingType.FIRST_PARTY) {
        // For first-party, check if all ticket tiers have price === 0 or null
        if (!event.ticket_tiers || event.ticket_tiers.length === 0) {
            isFree = true;
        } else {
            isFree = event.ticket_tiers.every(tier => 
                tier.price === null || tier.price === undefined || tier.price === 0
            );
        }
    }

    return {
        id: event.id ?? '',
        name: event.name,
        start_date: event.event_times.start_date,
        location: event.location,
        description: event.description,
        url: event.id ?? "",
        attendees,
        organization_name: organization?.name,
        organization_photo_id: organization?.logo_url,
        ticketing_url: ticketingUrl,
        is_free: isFree,
        emoji: event.emoji ?? '🎯',
        is_attending: isAttending,
    }
}