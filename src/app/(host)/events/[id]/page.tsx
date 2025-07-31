import { Metadata } from 'next';

import { eventService } from '@/dal/services/event-service';
import { redirect } from 'next/navigation';
import { ManageEvent } from './_components/manage-event';
import { attendeeService, organizationService, ticketsService, userService } from '@/dal/services';
import { AttendeeDTO } from '@/dal/dto/attendee.dto';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { UserDTO } from '@/dal/dto/user.dto';
import { transactionService } from '@/dal/services/transaction-service';
import { TransactionDTO } from '@/dal/dto/transactions.dto';
import { StripeIntegrationStatus } from '@/dal/dto/organization.dto';
export const dynamic = 'force-dynamic';

export interface TicketTierTickets {
  id: string;
  name: string;
  tickets: TicketDTO[];
}

export interface AttendeeTickets {
  attendee: AttendeeDTO;
  tiers: TicketTierTickets[];
  user: UserDTO;
}

export interface TransactionInfo {
  transaction: TransactionDTO;
  user: UserDTO;
}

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

  const tickets = await ticketsService.getTicketsByEvent(id);

  const attendeeTickets: AttendeeTickets[] = [];

  for (const ticket of tickets) {
    let attendeeTicket = attendeeTickets.find(
      (at) => at.attendee.id === ticket.attendee_id
    );
    if (!attendeeTicket) {
      const attendee = await attendeeService.getAttendeeById(
        ticket.attendee_id
      );
      if (attendee) {
        const user = await userService.getUserById(attendee.user_id!);
        if (user) {
          attendeeTicket = { attendee, tiers: [], user };
          attendeeTickets.push(attendeeTicket);
        }
      }
    }
    if (attendeeTicket) {
      let tier = attendeeTicket.tiers.find(t => t.id === ticket.ticket_tier_id);
      if (!tier) {
        const ticket_tier = await eventService.getTicketTierbyId(ticket.event_id, ticket.ticket_tier_id);
        if (ticket_tier) {
          tier = { id: ticket_tier.id!, name: ticket_tier.name, tickets: [] };
          attendeeTicket.tiers.push(tier);
        }
      }
      if (tier) {
        tier.tickets.push(ticket);
      }
    }
  }

  const transactions = await transactionService.getTransactionsByEvent(id);
  const transactionInfo: TransactionInfo[] = [];
  for (const transaction of transactions) {
    const attendee = await attendeeService.getAttendeeById(transaction.attendee_id);
    if (attendee) {
      const user = await userService.getUserById(attendee.user_id!);
      if (user) {
        transactionInfo.push({ transaction, user });
      }
    }
  }

  const organization = await organizationService.getOrganizationById(evt!.organization_id!);

  if (!organization) {
    redirect('/events');
    return <div>Organization not found</div>;
  }

  if (!evt) {
    redirect('/events');
    return <div>Event not found</div>;
  } else {
    return <ManageEvent evt={evt} attendeeData={attendeeTickets} transactions={transactionInfo} canSellTickets={organization.stripe_integration_settings?.status === StripeIntegrationStatus.ACTIVE} ticketingEnabled={organization.allow_stripe ?? false} />;
  }
}
