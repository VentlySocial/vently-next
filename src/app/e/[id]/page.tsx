export const dynamic = 'force-dynamic'

import NotFound from '@/app/_not-found/page';
import { eventService, organizationService } from '@/dal/services';
import { ConsumerEventPageContainer } from './_components/consumer-event-page-container';

interface EventPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;

  const event = await eventService.getEventById(id);
  if (!event) return <NotFound diagnostic={`Event not found for id: ${id}`} />;

  const organization = await organizationService.getOrganizationById(event.organization_id);

  return <ConsumerEventPageContainer event={event} organization={organization ?? undefined} />;
}
