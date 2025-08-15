import { getSession } from '@/lib/session/web-session';
import { Metadata } from 'next';
import { eventService, ticketsService } from '@/dal/services';
import { generateQrCodeData } from '@/lib/qrcodes';
import { redirect } from 'next/navigation';
import { TicketCard } from './_components/ticket-card';

export interface EntryInfo {
  id: string;
  qrCodeData: string;
  voided: boolean;
  checkedIn: boolean;
}

export interface TicketTierInfo {
  id: string;
  name: string;
  tickets: EntryInfo[];
}

export interface TicketInfo {
  eventId: string;
  flyerImageId: string;
  attendeeId: string;
  eventName: string;
  eventDate: Date;
  eventLocation: string;
  tiers: TicketTierInfo[];
}

async function getUserTickets(userId: string): Promise<TicketInfo[]> {
  const t = await ticketsService.getTicketsByUserId(userId);
  const event_tickets: TicketInfo[] = [];
  for (const ticket of t) {
    if (!event_tickets.find((t) => t.eventId === ticket.event_id)) {
      const event = await eventService.getEventById(ticket.event_id);
      if (event) {
        event_tickets.push({
          eventId: ticket.event_id,
          attendeeId: ticket.attendee_id,
          flyerImageId: event.flyer_image_id ?? '',
          eventName: event.name,
          eventDate: event.event_times?.start_date ?? new Date(),
          eventLocation: event.location?.name ?? '',
          tiers: [],
        });
      } else {
        console.log(`Event not found for id ${ticket.event_id}`);
      }
    }

    if (
      !event_tickets
        .find((t) => t.eventId === ticket.event_id)
        ?.tiers.find((t) => t.id === ticket.ticket_tier_id)
    ) {
      const tier = await eventService.getTicketTierbyId(ticket.event_id, ticket.ticket_tier_id);
      if (tier) {
        event_tickets
          .find((t) => t.eventId === ticket.event_id)
          ?.tiers.push({
            id: ticket.ticket_tier_id,
            name: tier.name,
            tickets: [],
          });
      }
    }

    const entryTicketInfo: EntryInfo = {
      id: ticket.id!,
      qrCodeData: await generateQrCodeData(ticket.id!),
      voided: ticket.is_void ?? false,
      checkedIn: ticket.is_checked_in ?? false,
    };

    event_tickets
      .find((t) => t.eventId === ticket.event_id)
      ?.tiers.find((t) => t.id === ticket.ticket_tier_id)
      ?.tickets.push(entryTicketInfo);
  }

  return event_tickets.filter((te) => te.eventDate > new Date());
}

export const metadata: Metadata = {
  title: 'Vently :: My Tickets',
  description: 'View and manage your event tickets on Vently.',
};

export default async function TicketsPage({ searchParams }: { searchParams: Promise<{ eventId?: string }> }) {
  const session = await getSession();
  const { eventId } = await searchParams;

  if (!session || !session.userId) {
    redirect('/login?redirect=/tickets');
  }

  const tickets = await getUserTickets(session.userId);

  return (
    <main className='flex flex-col min-h-screen'>
      <div className='container mx-auto px-4 py-10 max-w-2xl flex-1'>
        <h1 className='text-3xl font-bold mb-8 text-center mb-12'>
          Your Tickets
        </h1>
        {tickets.length === 0 ? (
          <div className='text-center text-muted-foreground'>
            You have no tickets yet. If you just purchased tickets, we may still be processing your payment. Please check back in a few minutes.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {tickets.map((ticket) => (
              <TicketCard key={ticket.eventId} ticketInfo={ticket} open={eventId === ticket.eventId}/>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
