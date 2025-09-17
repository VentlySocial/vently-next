import { Metadata } from "next";
import { getDevEvents } from "./_actions/events-actions";
import { EventFilter } from "./_components/event-filter";
import { ticketsService } from "@/dal/services/tickets-service";
import { attendeeService } from "@/dal/services/attendee-service";
import { userService } from "@/dal/services/user-service";
import { getSession } from "@/lib/session/web-session";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "Vently :: Dev Attendee Phones",
  description: "Select an event to view a CSV of attendee phone numbers.",
};

export default async function DevAttendeePhonesPage({ searchParams }: { searchParams: Promise<{ eventId?: string }> }) {
  const session = await getSession()
  if (!session) redirect('/dev/login')
  if (!session.isVentlyAdmin) redirect('/dev')

  const { eventId } = await searchParams

  let phonesCsv = ''
  let total = 0

  if (eventId) {
    // Get tickets for event -> attendees -> users -> phone numbers
    const tickets = await ticketsService.getTicketsByEvent(eventId)
    const attendeeIds = Array.from(new Set(tickets.map(t => t.attendee_id).filter(Boolean)))
    const attendees = await attendeeService.findByIds(attendeeIds)
    const userIds = Array.from(new Set(attendees.map(a => a.user_id).filter(Boolean) as string[]))
    const users = await userService.findByIds(userIds)
    const phones = users.map(u => u.phone_number).filter(Boolean)
    total = phones.length
    phonesCsv = phones.join(',')
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Attendee Phone Numbers</h1>

      <div className="bg-neutral-900 rounded-lg p-4">
        <h2 className="text-xl font-semibold mb-4">Select Event</h2>
        <EventFilter eventsLoader={getDevEvents} />
      </div>

      {eventId && (
        <div className="bg-neutral-900 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold">Phone Numbers ({total})</h2>
            <span className="text-xs text-neutral-400">Comma-separated</span>
          </div>
          <textarea readOnly value={phonesCsv} className="w-full h-48 text-sm p-3 rounded bg-neutral-800 border border-neutral-700" />
        </div>
      )}
    </div>
  )
}



