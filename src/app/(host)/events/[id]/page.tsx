import { Metadata } from 'next';

import { eventService } from '@/dal/services/event-service';
import { redirect } from 'next/navigation';
import { ManageEvent } from './_components/manage-event';
import { attendeeService, ticketsService, userService } from '@/dal/services';
import { AttendeeDTO } from '@/dal/dto/attendee.dto';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { UserDTO } from '@/dal/dto/user.dto';
export const dynamic = 'force-dynamic';

export interface TicketTierTickets {
  id: string;
  name: string;
  tickets: TicketDTO[];
}

export interface AttendeeTickets {
  attendee: AttendeeDTO;
  tiers: TicketTierTickets[];
  user: UserDTO;
}

export const metadata: Metadata = {
  title: 'Vently :: Manage Event',
  description: 'Manage event details, attendees, and more as a host on Vently.',
};

export default async function ManageEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const evt = await eventService.getEventById(id as string);

  const tickets = await ticketsService.getTicketsByEvent(id);

  const attendeeTickets: AttendeeTickets[] = [];

  for (const ticket of tickets) {
    let attendeeTicket = attendeeTickets.find(
      (at) => at.attendee.id === ticket.attendee_id
    );
    if (!attendeeTicket) {
      const attendee = await attendeeService.getAttendeeById(
        ticket.attendee_id
      );
      if (attendee) {
        const user = await userService.getUserById(attendee.user_id!);
        if (user) {
          attendeeTicket = { attendee, tiers: [], user };
          attendeeTickets.push(attendeeTicket);
        }
      }
    }
    if (attendeeTicket) {
      let tier = attendeeTicket.tiers.find(t => t.id === ticket.ticket_tier_id);
      if (!tier) {
        const ticket_tier = await eventService.getTicketTierbyId(ticket.event_id, ticket.ticket_tier_id);
        if (ticket_tier) {
          tier = { id: ticket_tier.id!, name: ticket_tier.name, tickets: [] };
          attendeeTicket.tiers.push(tier);
        }
      }
      if (tier) {
        tier.tickets.push(ticket);
      }
    }
  }

  console.log(attendeeTickets);

  if (!evt) {
    redirect('/events');
    return <div>Event not found</div>;
  } else {
    return <ManageEvent evt={evt} attendeeData={attendeeTickets} />;
  }
}
