import { Metadata } from 'next';

import { eventService } from '@/dal/services/event-service';
import { redirect } from 'next/navigation';
import { ManageEvent } from './_components/manage-event';

export const dynamic = 'force-dynamic';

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

  if (!evt) {
    redirect('/events');
    return <div>Event not found</div>;
  } else {
    return <ManageEvent evt={evt} />
  }
}
