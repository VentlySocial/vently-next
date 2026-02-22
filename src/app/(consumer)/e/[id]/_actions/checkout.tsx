'use server';

import { getSession } from '@/lib/session/web-session';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';
import {
  ticketsService,
  eventService,
  transactionService,
  attendeeService,
  organizationService,
  userService,
} from '@/dal/services';
import { TransactionStatus } from '@/dal/dto/transactions.dto';
import { TicketSalePart } from '@/dal/services/tickets-service';
import {
  PaymentProvider,
  TicketTier,
  TicketTransactionStatus,
  TicketingType,
} from '@/dal/dto/event.dto';
import { StripeIntegrationStatus } from '@/dal/dto/organization.dto';

import { createStripeCheckoutSession } from '@/infrastructure/stripe/stripe-account-manager';
import { emailService } from '@/infrastructure/aws/emails';
import { logger } from '@/lib/logger';

export async function getCheckoutSession(
  eventId: string,
  items: TicketCheckoutItem[]
): Promise<{ success: boolean; clientId: string; isNewAttendee: boolean }> {
  const event = await eventService.getEventById(eventId);
  if (!event) {
    return { success: false, clientId: '', isNewAttendee: false };
  }

  const session = await getSession();

  if (!session) {
    return { success: false, clientId: '', isNewAttendee: false };
  }

  const attendee = await attendeeService.getAttendeeForOrganization(
    session.userId,
    event.organization_id
  );
  if (!attendee) {
    return { success: false, clientId: '', isNewAttendee: false };
  }

  const organization = await organizationService.getOrganizationById(
    event.organization_id
  );
  if (!organization) {
    return { success: false, clientId: '', isNewAttendee: false };
  }

  if (
    organization.stripe_integration_settings?.status !==
    StripeIntegrationStatus.ACTIVE
  ) {
    return { success: false, clientId: '', isNewAttendee: false };
  }

  const transaction = await transactionService.createTransaction({
    organization_id: event.organization_id,
    attendee_id: attendee.attendee?.id ?? '',
    event_id: event.id!,
    amount_paid: 0,
    tax_amount: 0,
    total_price: items.reduce(
      (acc, item) => acc + (item.ticket_tier.price ?? 0) * item.quantity,
      0
    ),
    amount_refunded: 0,
    currency: 'USD',
    status: TransactionStatus.PENDING,
    details: items
      .filter(
        (item) =>
          item.quantity > 0 &&
          item.ticket_tier.price &&
          item.ticket_tier.price > 0
      )
      .map((item) => ({
        ticket_tier_id: item.ticket_tier.id!,
        quantity: item.quantity,
      })),
  });

  const clientId = await createStripeCheckoutSession(
    session.userId,
    event.id!,
    transaction.id!,
    items.filter(
      (item) =>
        item.quantity > 0 &&
        item.ticket_tier.price &&
        item.ticket_tier.price > 0
    )
  );

  return {
    success: true,
    clientId: clientId ?? '',
    isNewAttendee: attendee.isNewAttendee,
  };
}

export async function saveEmail(email: string) {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: 'Unauthorized',
    };
  }

  const user = await userService.getUserById(session.userId);

  if (!user) {
    return {
      success: false,
      message: 'User not found',
    };
  }
  await userService.updateUser(user.id!, { email: email });

  return {
    success: true,
    message: 'Email saved successfully',
  };
}

export async function checkout(eventId: string, items: TicketCheckoutItem[]) {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: 'Unauthorized',
    };
  }

  const user = await userService.getUserById(session.userId);
  if (!user) {
    return {
      success: false,
      message: 'User not found',
    };
  }

  const event = await eventService.getEventById(eventId);
  if (!event) {
    return {
      success: false,
      message: 'Event not found',
    };
  }

  const organization = await organizationService.getOrganizationById(
    event.organization_id
  );
  if (!organization) {
    return {
      success: false,
      message: 'Organization not found',
    };
  }

  const attendee = await attendeeService.getAttendeeForOrganization(
    session.userId,
    event.organization_id
  );
  if (!attendee) {
    return {
      success: false,
      message: 'Attendee not found',
    };
  }

  const transaction = await transactionService.createTransaction({
    organization_id: event.organization_id,
    attendee_id: attendee.attendee?.id ?? '',
    event_id: event.id!,
    amount_paid: 0,
    tax_amount: 0,
    total_price: 0,
    amount_refunded: 0,
    currency: 'USD',
    status: TransactionStatus.COMPLETED,
    date_completed: new Date(),
    details: items
      .filter(
        (item) =>
          item.quantity > 0 &&
          (!item.ticket_tier.price || item.ticket_tier.price === 0)
      )
      .map((item) => ({
        ticket_tier_id: item.ticket_tier.id!,
        quantity: item.quantity,
      })),
  });

  const ticketSalesParts: TicketSalePart[] = [];
  const ticketTiers: TicketTier[] = event.ticket_tiers ?? [];

  for (const item of items) {
    ticketSalesParts.push({
      ticket_tier_id: item.ticket_tier.id!,
      quantity: item.quantity,
    });
    const ticketTier = ticketTiers.find(
      (tier) => tier.id === item.ticket_tier.id
    );
    if (ticketTier) {
      ticketTier.number_remaining = ticketTier.capacity
        ? (ticketTier.number_remaining ?? 0) - item.quantity
        : undefined;
      ticketTier.sold = (ticketTier.sold ?? 0) + item.quantity;
    }
  }

  const tickets = await ticketsService.purchaseTickets(
    transaction.id!,
    ticketSalesParts
  );

  for (const ticketTier of ticketTiers) {
    await eventService.updateTicketTier(event.id!, ticketTier.id!, {
      number_remaining: ticketTier.number_remaining,
      sold: ticketTier.sold,
    });
  }

  await eventService.addTicketTransaction(event.id!, {
    id: transaction.id!,
    attendee_id: attendee.attendee?.id ?? '',
    transaction_status: TicketTransactionStatus.SALE_COMPLETED,
    payment_provider: PaymentProvider.NONE,
    purchase_date: new Date(),
    tickets: tickets.map((ticket) => ticket.id!),
    total_amount: transaction.total_price,
    total_tax: transaction.tax_amount,
    total_fee: 0,
    total_refunded: 0,
  });

  // Add RSVP if not already added
  await eventService.addRsvp(event.id!, session.userId);

  emailService.sendConfirmationEmail(tickets);

  return {
    success: true,
    message: 'Tickets purchased successfully',
    isNewAttendee: attendee.isNewAttendee,
    tickets,
  };
}

export async function saveAttendeeDetails(eventId: string, allowSms: boolean) {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: 'Unauthorized',
    };
  }

  const event = await eventService.getEventById(eventId);
  if (!event) {
    return {
      success: false,
      message: 'Event not found',
    };
  }

  const attendee = await attendeeService.getAttendeeForOrganization(
    session.userId,
    event.organization_id
  );
  if (!attendee) {
    return {
      success: false,
      message: 'Attendee not found',
    };
  }

  await attendeeService.updateAttendee(attendee.attendee?.id ?? '', {
    ...attendee.attendee,
    sms_opt_in: allowSms,
  });

  return {
    success: true,
    message: 'Attendee details saved successfully',
  };
}

export async function addRsvpForThirdPartyTicketing(eventId: string): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: 'User not logged in',
    };
  }

  try {
    const event = await eventService.getEventById(eventId);
    if (!event) {
      return {
        success: false,
        message: 'Event not found',
      };
    }

    // Only add RSVP for third-party ticketing events
    if (event.ticketing_type !== TicketingType.THIRD_PARTY) {
      return {
        success: false,
        message: 'Event is not a third-party ticketing event',
      };
    }

    await eventService.addRsvp(eventId, session.userId);

    return {
      success: true,
    };
  } catch (error) {
    logger.api.error('Error adding RSVP', { action: 'checkout-add-rsvp' }, {
      eventId,
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      message: 'Failed to add RSVP',
    };
  }
}
