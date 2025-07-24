import { ConsumerEventDetails } from './consumer-event-details';
import { EventDTO, TicketingType, TicketTier } from '@/dal/dto/event.dto';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { ConsumerEventTickets } from './consumer-event-tickets';
import { ConsumerEventDescription } from './consumer-event-description';
import { ConsumerEventLineupCard } from './consumer-event-lineup-card';
import { ArrowLeftIcon } from 'lucide-react';
import Link from 'next/link';
import { eventService } from '@/dal/services';

export interface TicketCheckoutItem {
  ticket_tier: TicketTier;
  quantity: number;
}

export async function ConsumerEventPageContainer({
  event,
  organization,
}: {
  event: EventDTO;
  organization?: OrganizationDTO;
}) {
  let ev = event;
  let ticketCheckoutItems: TicketCheckoutItem[] = [];

  console.log(event);

  if (event.ticketing_type !== TicketingType.THIRD_PARTY) {
    if (!event.ticket_tiers || event.ticket_tiers.length === 0) {
      ev = await eventService.addTicketTier(event.id!, {
        name: 'General Admission',
        description: 'General admission to the event',
        price: 0,
        capacity: undefined,
      });
    }

    const items: TicketCheckoutItem[] = [];
    for (const ticket of ev.ticket_tiers ?? []) {
      items.push({
        ticket_tier: ticket,
        quantity: 0,
      });
    }

    ticketCheckoutItems = items;
  }

  return (
    <div className='min-h-screen bg-black text-white'>
      <div className='container mx-auto px-6 py-8 space-y-6 max-w-5xl'>
        <Link href='/'>
          <div className='flex items-center gap-2 mb-4 text-neutral-400 hover:text-white'>
            <ArrowLeftIcon className='w-6 h-6' />
            <span className='text-md'>Go back</span>
          </div>
        </Link>
        <ConsumerEventDetails event={ev} organization={organization} />
        <ConsumerEventTickets
          event={ev}
          primary_color={ev.primary_color ?? '#000000'}
          checkout_items={ticketCheckoutItems}
          third_party_ticketing_details={
            ev.ticketing_type === TicketingType.THIRD_PARTY
              ? {
                  provider:
                    ev.third_party_ticketing_details?.provider_name ?? '',
                  url: ev.third_party_ticketing_details?.event_page_url ?? '',
                }
              : undefined
          }
        />
        {ev.description && (
          <ConsumerEventDescription description={ev.description} />
        )}
        {ev.lineup && <ConsumerEventLineupCard lineup={ev.lineup} />}
      </div>
    </div>
  );
}
