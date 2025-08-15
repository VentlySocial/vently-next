import { NextRequest, NextResponse } from 'next/server'
import { eventService } from '@/dal/services/event-service'
import { getSession } from '@/lib/session/web-session'
import { TicketDTO } from '@/dal/dto/tickets.dto'
import { OrganizationRole } from '@/dal/dto/user.dto'
import { ticketsService } from '@/dal/services/tickets-service'
import { attendeeService } from '@/dal/services/attendee-service'
import { userService } from '@/dal/services/user-service'
import { TicketTier } from '@/dal/dto/event.dto'
import { UserDTO } from '@/dal/dto/user.dto'

export const dynamic = 'force-dynamic'

function escapeCsv(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function ticketToCsvRow(ticket: TicketDTO, tier: TicketTier, user: UserDTO): string[] {
  return [
    escapeCsv(ticket.id),
    escapeCsv(tier.name),
    escapeCsv(user.first_name),
    escapeCsv(user.last_name),
    escapeCsv(user.email),
    escapeCsv(ticket.is_checked_in ? 'Yes' : 'No'),
  ]
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || !session.userId) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const { id } = await params
  const eventId = id
  const event = await eventService.getEventById(eventId)
  if (!event) {
    return new NextResponse('Event not found', { status: 404 })
  }

  // Only allow users with access to the event to export
  if (
    !session.isVentlyAdmin &&
    (
      session.currentHostOrganizationId !== event.organization_id ||
      !session.hostOrganizations.some(
        org =>
          org.organization_id === event.organization_id &&
          (org.role === OrganizationRole.ADMIN || org.role === OrganizationRole.OWNER)
      )
    )
  ) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // Download all tickets for the event
  const tickets: TicketDTO[] = await ticketsService.getTicketsByEvent(eventId)

  // CSV header
  const header = [
    'Ticket ID',
    'Ticket Tier',
    'First Name',
    'Last Name',
    'Email',
    'Checked In',
  ].join(',')

  // CSV rows
  const rows: string[] = [header]
  for (const ticket of tickets) {
    const attendee = await attendeeService.getAttendeeById(ticket.attendee_id)
    if (!attendee || !attendee.user_id) {
      continue
    }
    const user = await userService.getUserById(attendee.user_id)
    if (!user) {
      continue
    }
    rows.push(ticketToCsvRow(ticket, event.ticket_tiers!.find(a=>a.id === ticket.ticket_tier_id)!, user).join(','))
  }
  const csv = rows.join('\r\n')

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(event.name)}-Tickets.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
