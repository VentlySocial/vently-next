import { Metadata } from "next";
import { getSession } from '@/lib/session';
import DashboardContainer from './_components/dashboard-container';
import { redirect } from 'next/navigation';
import { eventService } from '@/dal/services';
import { EventStatus } from '@/dal/dto/event.dto';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Vently :: Host Events Dashboard",
  description: "View and manage your organization's events on Vently.",
};

export default async function DashboardPage() {

  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  if (!session.currentHostOrganizationId) {
    redirect('/login')
  }

  const events = await eventService.getOrganizationEvents(session.currentHostOrganizationId)

  const upcomingEvents = events.filter(event => event.event_times.start_date > new Date() && (event.status !== EventStatus.DELETED && event.status !== EventStatus.DRAFT))
  const pastEvents = events.filter(event => event.event_times.start_date < new Date() && event.status !== EventStatus.DELETED)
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
