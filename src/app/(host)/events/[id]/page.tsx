import { Metadata } from "next";

import {
  UnderlinedTabs,
  UnderlinedTabsTrigger,
  UnderlinedTabsContent,
  UnderlinedTabsList,
} from '@/components/underlined-tabs';
import { EventDetailsTab } from './_components/event-details/event-details-tab';
import { eventService } from '@/dal/services/event-service';
import { redirect } from 'next/navigation';
import AttendeeTabContainer from './_components/attendees/attendee-tab-container';
import { Suspense } from 'react';
import { isMvp } from '@/configs/client-flags';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Vently :: Manage Event",
  description: "Manage event details, attendees, and more as a host on Vently.",
};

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
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-neutral-400 hover:text-neutral-100 text-sm font-medium transition-colors mr-8"
            aria-label="Back to events"
          >
<ArrowLeft className='size-4'/>Back
          </Link>
            <UnderlinedTabsTrigger value='details'>
              Details
            </UnderlinedTabsTrigger>

            { !isMvp () && (
              <UnderlinedTabsTrigger value='people'>People</UnderlinedTabsTrigger>
            )}
          </UnderlinedTabsList>
          <UnderlinedTabsContent value='details'>
            <div className='flex flex-col gap-[24px]'>
              <EventDetailsTab evt={evt} />
            </div>
          </UnderlinedTabsContent>
          { !isMvp () && (
            <UnderlinedTabsContent value='people'>
              <Suspense><AttendeeTabContainer event={evt} /></Suspense>
            </UnderlinedTabsContent>
          )}
        </UnderlinedTabs>
      </div>
    );
  }
}
