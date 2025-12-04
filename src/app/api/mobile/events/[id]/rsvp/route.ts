import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { eventService } from '@/dal/services/event-service';
import { attendeeService } from '@/dal/services/attendee-service';
import { AttendeeStatus } from '@/dal/dto/attendee.dto';
import { eventToMobileEventResponseDTO } from '@/dal/dto/mobile-api/responses/event.response';
import { sendToUsers } from '@/infrastructure/firebase/notifications-service';
import { addMemberToChannel, removeMemberFromChannel } from '@/infrastructure/streamchat/chatService';
import { userService } from '@/dal/services/user-service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return MobileErrors.badRequest('Event ID is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const event = await eventService.getEventById(id);
        if (!event) {
            return MobileErrors.notFound('Event not found');
        }

        // Get or create attendee for the organization
        const { attendee, isNewAttendee } = await attendeeService.getAttendeeForOrganization(
            session.userId,
            event.organization_id
        );

        if (!attendee) {
            return MobileErrors.internalServerError();
        }

        // Update attendee status to ACTIVE if it was a new attendee or inactive
        if (isNewAttendee || attendee.status !== AttendeeStatus.ACTIVE) {
            await attendeeService.updateAttendee(attendee.id!, {
                ...attendee,
                status: AttendeeStatus.ACTIVE,
            });
        }

        // Add RSVP to the event
        await eventService.addRsvp(id, session.userId);

        const user = await userService.getUserById(attendee.user_id!);

        await addMemberToChannel(id, session.userId, user?.first_name ?? "Unknown");

        await sendToUsers({
          userIds: [session.userId],
          notification: {
              title: `Vently: ${event.name}`,
              body:`${user?.first_name ?? "Unknown"} has RSVPed to the event!`
          },
      });
        // Return the updated event with attendees
        const updatedEvent = await eventService.getEventById(id);
        const eventResponse = await eventToMobileEventResponseDTO(updatedEvent!, session.userId);
        return NextResponse.json(eventResponse, { status: 201 });

    } catch (error) {
        console.error('Error RSVPing to event:', error);
        return MobileErrors.internalServerError();
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return MobileErrors.badRequest('Event ID is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const event = await eventService.getEventById(id);
        if (!event) {
            return MobileErrors.notFound('Event not found');
        }

        // Remove RSVP from the event
        await eventService.removeRsvp(id, session.userId);

        await removeMemberFromChannel(id, session.userId);

        // Return the updated event with attendees
        const updatedEvent = await eventService.getEventById(id);
        const eventResponse = await eventToMobileEventResponseDTO(updatedEvent!, session.userId);
        return NextResponse.json(eventResponse);

    } catch (error) {
        console.error('Error removing RSVP from event:', error);
        return MobileErrors.internalServerError();
    }
}

