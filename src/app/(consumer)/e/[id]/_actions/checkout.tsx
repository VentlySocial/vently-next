"use server"

import { getSession } from "@/lib/session";
import { TicketCheckoutItem } from "../_components/consumer-checkout-drawer";
import { ticketsService, eventService, transactionService, attendeeService } from "@/dal/services";
import { TransactionStatus } from "@/dal/dto/transactions.dto";
import { TicketSalePart } from "@/dal/services/tickets-service";
import { PaymentProvider, TicketTier, TicketTransactionStatus } from "@/dal/dto/event.dto";

export async function checkout(eventId: string, items: TicketCheckoutItem[]) {
    const session = await getSession()

    console.log(items);

    if (!session) {
        return {
            success: false,
            message: 'Unauthorized',
        }
    }

    const event = await eventService.getEventById(eventId)
    if (!event) {
        return {
            success: false,
            message: 'Event not found',
        }
    }

    const attendee = await attendeeService.getAttendeeForOrganization({ userId: session.userId, organizationId: event.organization_id })
    if (!attendee) {
        return {
            success: false,
            message: 'Attendee not found'
        }
    }

    const transaction = await transactionService.createTransaction({
        organization_id: event.organization_id,
        attendee_id: attendee.attendee.id!,
        event_id: event.id!,
        amount_paid: 0,
        tax_amount: 0,
        total_price: items.reduce((acc, item) => acc + (item.ticket_tier.price ?? 0) * item.quantity, 0),
        amount_refunded: 0,
        currency: "USD",
        status: TransactionStatus.COMPLETED,
        date_completed: new Date(),
    })

    const ticketSalesParts: TicketSalePart[] = []
    const ticketTiers: TicketTier[] = event.ticket_tiers ?? []

    for (const item of items) {
        ticketSalesParts.push({
            ticket_tier_id: item.ticket_tier.id!,
            quantity: item.quantity,
        })
        const ticketTier = ticketTiers.find(tier => tier.id === item.ticket_tier.id)
        if (ticketTier) {
            ticketTier.number_remaining = ticketTier.capacity ? (ticketTier.number_remaining ?? 0) - item.quantity : undefined
            ticketTier.sold = (ticketTier.sold ?? 0) + item.quantity
        }
    }

    const tickets = await ticketsService.purchaseTickets(transaction.id!, ticketSalesParts)

    for (const ticketTier of ticketTiers) {
        await eventService.updateTicketTier(event.id!, ticketTier.id!, {
            number_remaining: ticketTier.number_remaining,
            sold: ticketTier.sold,
        })
    }

    await eventService.addTicketTransaction(event.id!, {
        id: transaction.id!,
        attendee_id: attendee.attendee.id!,
        transaction_status: TicketTransactionStatus.SALE_COMPLETED,
        payment_provider: PaymentProvider.NONE,
        purchase_date: new Date(),
        tickets: tickets.map(ticket => ticket.id!),
        total_amount: transaction.total_price,
        total_tax: transaction.tax_amount,
        total_fee: 0,
        total_refunded: 0,
    })

    return {
        success: true,
        message: 'Tickets purchased successfully',
        isNewAttendee: attendee.isNewAttendee,
        tickets,
    }
}

export async function saveAttendeeDetails(eventId: string, allowSms: boolean) {
    const session = await getSession()

    if (!session) {
        return {
            success: false,
            message: 'Unauthorized',
        }
    }

    const event = await eventService.getEventById(eventId)
    if (!event) {
        return {
            success: false,
            message: 'Event not found',
        }
    }

    const attendee = await attendeeService.getAttendeeForOrganization({ userId: session.userId, organizationId: event.organization_id })
    if (!attendee) {
        return {
            success: false,
            message: 'Attendee not found',
        }
    }

    await attendeeService.updateAttendee(attendee.attendee.id!, {
        ...attendee.attendee,
        sms_opt_in: allowSms,
    })

    return {
        success: true,
        message: 'Attendee details saved successfully',
    }
}