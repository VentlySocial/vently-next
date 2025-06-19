import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import EventDetailsTab from './_components/event-details-tab';
import { Button } from '@/components/ui/button';
import { VentlyButton } from '@/components/vently-button';
import { EventDTO, EventStatus } from '@/dal/dto/event-dto';

export default function ManageEventPage() {

  const evt: EventDTO = {
    id: '1',
    name: 'DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe',
    image_url: '/mock/1.jpg',
    description: 'This is a sample event description',
    event_times: {
      start_date: new Date(),
      end_date: new Date(),
      timezone: 'UTC',
    },
    location: {
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip_code: '10001',
      coordinates: {
        latitude: 40.7128,
        longitude: -74.006,
      },
    },
    ticket_tiers: [
      {
        id: '1',
        name: 'Early Bird',
        price: 100,
        description: 'Early Bird',
        number_remaining: 100,
        sold: 0,
        capacity: 100,
        sales_window: {
          date: new Date(),
          duration: 1,
          timezone: 'UTC',
        },
      },
    ],
    lineup: [
      {
        id: '1',
        name: 'Adam X',
        imageUrl: '/lineup-mock.png',
      },
      {
        id: '2',
        name: 'Mike Parker',
        imageUrl: '/lineup-mock.png',
      },
      {
        id: '3',
        name: 'Annika Wolfe',
        imageUrl: '/lineup-mock.png',
      },
    ],
    sales: [
      {
        id: '1',
        ticket_tier_id: '1',
        quantity: 1,
        price: 100,
        currency: 'USD',
      },
    ],
    status: EventStatus.PENDING,
    community_id: '1',
  }


  return (
    <div className='w-full max-w-[1232px] space-y-6'>
      <Tabs defaultValue='account' className='w-full m-6 ml-0'>
        <div className='flex flex-row justify-between space-y-4'>
          <TabsList>
            <TabsTrigger value='details'>Details</TabsTrigger>
            <TabsTrigger value='attendees'>Attendees</TabsTrigger>
          </TabsList>
          <div className='flex flex-row gap-4'>
            <Button variant='outline'>Save</Button>
            <VentlyButton>Publish</VentlyButton>
          </div>
        </div>
        <TabsContent value='details'>
          <EventDetailsTab evt={evt} />
        </TabsContent>
        <TabsContent value='attendees'>Change your password here.</TabsContent>
      </Tabs>
    </div>
  );
}
