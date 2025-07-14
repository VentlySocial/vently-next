export const dynamic = 'force-dynamic';

import { attendeeService } from '@/dal/services/attendee-service';
import { ticketsService } from '@/dal/services/tickets-service';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { AttendeeTicketsData } from './attendees-tab';
import AttendeesTab from './attendees-tab';
import { EventDTO } from '@/dal/dto/event.dto';
import { userService } from '@/dal/services/user-service';

interface AttendeeTabContainerProps {
  event: EventDTO;
}

export default async function AttendeeTabContainer({
  event,
}: AttendeeTabContainerProps) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  // Fetch all tickets for the event
  const eventTickets = await ticketsService.getTicketsByEvent(event.id!);

  const attendeeIds = new Set<string>(
    eventTickets.map((ticket) => ticket.attendee_id)
  );

  const attendeeTicketsData: AttendeeTicketsData[] = [];

  attendeeIds.forEach(async (attendeeId) => {
    const attendee = await attendeeService.getAttendeeById(attendeeId);
    if (attendee && attendee.user_id) {
      const user = await userService.getUserById(attendee.user_id);
      if (user) {
      attendeeTicketsData.push({
        user: user,
        attendee: attendee,
        tickets: eventTickets.filter(
          (ticket) => ticket.attendee_id === attendeeId
          ),
        });
      }
    }
  });

  return <AttendeesTab attendeeData={attendeeTicketsData} />;
}
