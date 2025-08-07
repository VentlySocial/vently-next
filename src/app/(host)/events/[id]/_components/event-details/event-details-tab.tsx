export const dynamic = 'force-dynamic'

import EventDetailsCard from './event-details-card';
import { EventDTO, EventSeriesType, TicketingType } from '@/dal/dto/event.dto';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { TicketsTable } from '../ticket-tiers/ticket-tiers-table';
import { LineupTable } from '../lineups/lineup-table';
import { PromoCodesTable } from '../promo-codes/promo-codes-table';
import { redirect } from 'next/navigation';
import { isMvp } from '@/configs/client-flags';
import ThirdPartyTicketing from '../ticket-tiers/third-party-ticketing';

export function EventDetailsTab({evt, canSellTickets, ticketingEnabled}: {evt: EventDTO | null, canSellTickets: boolean, ticketingEnabled: boolean}) {
  if (!evt || !evt.id) {
    redirect('/events');
    return;
  }

  return (
    <div className='flex flex-col gap-4 w-full mt-6'>
      <EventDetailsCard
        id={evt.id}
        name={evt.name}
        image_url={evt.flyer_image_id ?? null}
        description={evt.description}
        event_times={{
          start_date: evt.event_times.start_date,
          end_date: evt.event_times.end_date ?? null,
          timezone: evt.event_times.timezone,
        }}
        is_series={evt.is_event_series}
        series_type={evt.event_series_type ?? EventSeriesType.NOT_SERIES}
        selected_days={evt.event_series_selections ?? []}
        status={evt.status}
        location={{
          address: evt.location.address,
          city: evt.location.city,
          state: evt.location.state,
          zip_code: evt.location.zip_code,
          coordinates: {
            latitude: evt.location.coordinates.latitude,
            longitude: evt.location.coordinates.longitude,
          },
        }}
      />

<div className='bg-neutral-900 relative rounded-2xl w-full mx-auto border-1 border-neutral-800'>
      <Tabs defaultValue='tickets' className='w-full'>
        <TabsList className='m-4 mb-1'>
          <TabsTrigger value='tickets'>Tickets</TabsTrigger>
          { !isMvp() && <TabsTrigger value='lineup'>Lineup</TabsTrigger> }
          { !isMvp() && <TabsTrigger value='promo-codes'>Promo codes</TabsTrigger> }
        </TabsList>
        <TabsContent value='tickets'>
          { evt.ticketing_type === TicketingType.FIRST_PARTY && <TicketsTable eventId={evt.id ?? ''} tickets={evt.ticket_tiers ?? []} canSellTickets={canSellTickets} ticketingEnabled={ticketingEnabled} /> }
          { evt.ticketing_type === TicketingType.THIRD_PARTY && <ThirdPartyTicketing evt={evt} /> }
        </TabsContent>
        { !isMvp() && (
          <TabsContent value='lineup'>
            <LineupTable items={evt.lineup ?? []} />
          </TabsContent>
        )}
        { !isMvp() && (
          <TabsContent value='promo-codes'>
            <PromoCodesTable promoCodes={evt.promo_codes ?? []} ticketTiers={evt.ticket_tiers ?? []} />
          </TabsContent>
        )}
      </Tabs>
      </div>
    </div>
  );
}

  export default EventDetailsTab;
