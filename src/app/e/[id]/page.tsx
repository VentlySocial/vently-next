export const dynamic = 'force-dynamic'

import { getSession } from '@/lib/session';
import { redirect, notFound } from 'next/navigation';
import { eventService, organizationService } from '@/dal/services';

import MainSection from './_components/main-section';
import DescriptionSection from './_components/description-section';
import LineupSection from './_components/lineup-section';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
interface EventPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect('/login');
  if (!session.currentOrganization) redirect('/login');

  const event = await eventService.getEventById(id);
  if (!event) notFound();

  const organization = await organizationService.getOrganizationById(event.organization_id);
  if (!organization) notFound();

  // Image URL (placeholder logic, update as needed)


  return (
   <div className='flex flex-col gap-[16px]'>
    <MainSection event={event} organization={organization} />
    <DescriptionSection description={event.description} />
    {event.lineup && event.lineup.length > 0 ?     <LineupSection lineup={event.lineup} />: <> </>}


   </div>
  );
}
