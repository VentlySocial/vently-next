import { Metadata } from "next";
import { getSession } from '@/lib/session';
import DashboardContainer from './_components/dashboard-container';
import { redirect } from 'next/navigation';
import { eventService } from '@/dal/services';
import { EventStatus } from '@/dal/dto/event.dto';
import { getStats } from "./_actions/fin";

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
  const pastEvents = events.filter(event => event.event_times.start_date < new Date() && event.status !== EventStatus.DELETED && event.status !== EventStatus.DRAFT)
  const drafts = events.filter(event => event.status === EventStatus.DRAFT)

  //const revenue = await eventService.totalRevenueForOrganization(session.currentHostOrganizationId)
  const rsvps = await eventService.totalRsvpsForOrganization(session.currentHostOrganizationId)

  const finStats = await getStats(session.currentHostOrganizationId);

  const stats = [
    {
      title: 'Total Revenue',
      value: finStats.totalRevenue === -1 ? 'No data' : `$${(finStats.totalRevenue).toFixed(2)}`,
      change: ''
    },
    {
      title: 'Pending Payout',
      value: finStats.pendingPayoutAmount === -1 ? 'No data' : `$${(finStats.pendingPayoutAmount).toFixed(2)}`,
      change: ''
    },
    {
      title: 'RSVPs',
      value: rsvps.toString(),
      change: ''
    }
  ]

  return (
   <DashboardContainer upcomingEvents={upcomingEvents} pastEvents={pastEvents} drafts={drafts} stats={stats} />
  );
}
