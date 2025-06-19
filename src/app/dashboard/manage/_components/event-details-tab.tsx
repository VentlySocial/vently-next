
import EventDetailsCard from './event-details-card';
import { EventStatus } from '@/infrastructure/mongodb/dtos/event.dto';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { TicketsTable } from './tickets-table';
import { LineupTable } from './lineup-table';
import { PromoCodesTable } from './promo-codes-table';

interface EventDetailsProps {
  name?: string;
  date?: string;
  time?: string;
  venue?: string;
  location?: string;
  description?: string;
  imageUrl?: string;
}

export function EventDetailsTab({
  name = 'DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe',
  imageUrl = '/mock/1.jpg',
}: EventDetailsProps) {
  return (
    <div className='flex flex-col gap-4 w-full mt-6'>
      <EventDetailsCard
        name={name}
        image_url={imageUrl}
        description='This is a sample event description'
        event_times={{
          start_date: new Date(),
          end_date: new Date(),
          timezone: 'UTC',
        }}
        status={EventStatus.DRAFT}
        location={{
          address: '123 Main St',
          city: 'New York',
          state: 'NY',
          zip_code: '10001',
          coordinates: {
            latitude: 40.7128,
            longitude: -74.006,
          },
        }}
      />

<div className='bg-neutral-900 relative rounded-2xl w-full mx-auto border-1 border-neutral-800'>
      <Tabs defaultValue='tickets' className='w-full'>
        <TabsList className='m-4 mb-1'>
          <TabsTrigger value='tickets'>Tickets</TabsTrigger>
          <TabsTrigger value='lineup'>Lineup</TabsTrigger>
          <TabsTrigger value='promo-codes'>Promo codes</TabsTrigger>
        </TabsList>
        <TabsContent value='tickets'>
          <TicketsTable />
        </TabsContent>
        <TabsContent value='lineup'>
          <LineupTable />
        </TabsContent>
        <TabsContent value='promo-codes'>
          <PromoCodesTable />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}

  export default EventDetailsTab;
