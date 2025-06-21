import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
//import EventDetailsTab from './_components/event-details-tab';
import { Button } from '@/components/ui/button';
import { VentlyButton } from '@/components/vently-button';

export default function ManageEventPage() {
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
          {/* <EventDetailsTab evt={null} /> */}
        </TabsContent>
        <TabsContent value='attendees'>Change your password here.</TabsContent>
      </Tabs>
    </div>
  );
}
