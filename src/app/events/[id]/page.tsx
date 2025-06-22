import {
  UnderlinedTabs,
  UnderlinedTabsTrigger,
  UnderlinedTabsContent,
  UnderlinedTabsList,
} from '@/components/underlined-tabs';
import { EventDetailsTab } from './_components/event-details-tab';
import { eventService } from '@/dal/services/event-service';
import { EventDTO } from '@/dal/dto/event.dto';
import { redirect } from 'next/navigation';

export default async function ManageEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const evt = await eventService.getEventById(id as string);
  if (!evt) {
    redirect('/events');
    return ( <div>Event not found</div> )
  } else {
    return (
      <div className='w-full max-w-[1232px] space-y-6'>
        <UnderlinedTabs defaultValue='details'>
          <UnderlinedTabsList>
            <UnderlinedTabsTrigger value='details'>
              Details
            </UnderlinedTabsTrigger>
            <UnderlinedTabsTrigger value='people'>People</UnderlinedTabsTrigger>
            <UnderlinedTabsTrigger value='blasts'>Blasts</UnderlinedTabsTrigger>
          </UnderlinedTabsList>
          <UnderlinedTabsContent value='details'>
            <div className='flex flex-col gap-[24px]'>
              <EventDetailsTab evt={evt} />
            </div>
          </UnderlinedTabsContent>
          <UnderlinedTabsContent value='people'>
            People content
          </UnderlinedTabsContent>
          <UnderlinedTabsContent value='blasts'>
            Blasts content
          </UnderlinedTabsContent>
        </UnderlinedTabs>
      </div>
    );
  }
}
