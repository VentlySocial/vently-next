export const dynamic = 'force-dynamic'

import NotFound from '@/app/_not-found/page';
import { attendeeService, eventService, organizationService, userService } from '@/dal/services';
import { ConsumerEventPageContainer } from './_components/consumer-event-page-container';
import { Metadata } from "next";
import { config } from '@/configs/config';
import { FacepilePerson } from '@/components/face-pile';
import { ticketsService } from '@/dal/services';

interface EventPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  // Try to fetch event name for title
  try {
    const event = await (await import('@/dal/services')).eventService.getEventById(id);
    if (event && event.name) {
      return {
        title: `Vently :: ${event.name}`,
        description: event.description || 'Event details and tickets on Vently.',
      };
    }
  } catch {}
  return {
    title: 'Vently :: Event Details',
    description: 'Event details and tickets on Vently.',
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;

  const event = await eventService.getEventById(id);
  if (!event) return <NotFound diagnostic={`Event not found for id: ${id}`} />;

  const organization = await organizationService.getOrganizationById(event.organization_id);



  const tickets = await ticketsService.getTicketsByEvent(id);

  const attendeeTickets: FacepilePerson[] = [];

  for (const ticket of tickets) {
    let attendeeTicket = attendeeTickets.find(
      (at) => at.id === ticket.attendee_id
    );
    if (!attendeeTicket) {
      const attendee = await attendeeService.getAttendeeById(
        ticket.attendee_id
      );
      if (attendee) {
        const user = await userService.getUserById(attendee.user_id!);
        if (user) {
          attendeeTicket = { id: attendee.id!, name: user.first_name + ' ' + user.last_name, photo: user.profile_photo_id };
          attendeeTickets.push(attendeeTicket);
        }
      }
    }
  }

  return <ConsumerEventPageContainer event={event} attendeesFaces={attendeeTickets} organization={organization ?? undefined} publishableKey={config.stripe.publishableKey} />;
}
