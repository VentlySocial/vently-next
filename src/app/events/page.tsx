export const dynamic = 'force-dynamic'
import { getSession } from '@/lib/session';
import DashboardContainer from './_components/dashboard-container';
import { redirect } from 'next/navigation';
import { eventService } from '@/dal/services';
import { EventStatus } from '@/dal/dto/event.dto';

export default async function DashboardPage() {

  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  if (!session.currentOrganization) {
    redirect('/login')
  }

  const events = await eventService.getOrganizationEvents(session.currentOrganization?.organization_id ?? '')

  const upcomingEvents = events.filter(event => event.event_times.start_date > new Date())
  const pastEvents = events.filter(event => event.event_times.start_date < new Date())
  const drafts = events.filter(event => event.status === EventStatus.DRAFT)

  /*
  const revenue = await eventService.totalRevenueForOrganization(session.currentOrganization?.organization_id ?? '')
  const rsvps = await eventService.totalRsvpsForOrganization(session.currentOrganization?.organization_id ?? '')

  const stats = [
    {
      title: 'Total Revenue',
      value: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(revenue),
      change: '-'
    },
    {
      title: 'Pending Payout',
      value: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(revenue),
      change: '-'
    },
    {
      title: 'RSVPs',
      value: rsvps.toString(),
      change: '-'
    }
  ]
*/

  return (
   <DashboardContainer upcomingEvents={upcomingEvents} pastEvents={pastEvents} drafts={drafts} stats={[]} />
  );
}
