import { getSession } from '@/lib/session';
import DashboardContainer from './_components/dashboard-container';
import { redirect } from 'next/navigation';
import { eventService } from '@/dal/services';

export default async function DashboardPage() {

  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  const events = await eventService.getOrganizationEvents(session.currentOrganization?.organization_id ?? '')
  console.log('events', events)
  return (
   <DashboardContainer events={events} />
  );
}
