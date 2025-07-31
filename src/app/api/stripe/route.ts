import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { organizationService, ticketsService, transactionService } from "@/dal/services";
import { StripeIntegrationStatus } from "@/dal/dto/organization.dto";
import { TransactionStatus } from "@/dal/dto/transactions.dto";
import { eventService } from "@/dal/services";

export async function POST(req: NextRequest) {
    try {
        const evt = req.body as unknown as Stripe.Event;
        
        switch (evt.type) {
            case 'checkout.session.async_payment_succeeded':
                const checkout = evt.data.object;
                const transactionId = checkout.metadata?.transaction_id;
                const eventId = checkout.metadata?.event_id;
                if (transactionId && eventId) {
                    const transaction = await transactionService.getTransactionById(transactionId);
                    if (transaction) {

                        if (transaction.status=== TransactionStatus.PENDING) {
                        for (const detail of transaction.details ?? []) {
                            const ticketTier = await eventService.getTicketTierbyId(eventId, detail.ticket_tier_id);
                            if (ticketTier) {
                                
                                if (ticketTier.capacity && ticketTier.capacity > 0) {
                                    ticketTier.number_remaining = (ticketTier.number_remaining ?? ticketTier.capacity) - detail.quantity;
                                    await eventService.updateTicketTier(eventId, ticketTier.id!, {
                                        number_remaining: ticketTier.number_remaining,
                                    });
                                } 

                                ticketsService.purchaseTickets(transactionId, [
                                    {
                                        ticket_tier_id: detail.ticket_tier_id,
                                        quantity: detail.quantity,
                                    }
                                ]);
                            }
                        }   
                        await transactionService.updateTransactionStatus(transactionId, TransactionStatus.COMPLETED);
                    }
                }
            }
            break;
            case 'account.updated':
                const account = evt.data.object;
                if (account.details_submitted) {
                    await organizationService.updateOrganization({
                        id: account.metadata?.organizationId,
                        stripe_integration_settings: {
                            stripe_account_id: account.id,
                            status: StripeIntegrationStatus.PENDING_APPROVAL
                        }
                    });
                } else if (account.payouts_enabled) {
                    await organizationService.updateOrganization({
                        id: account.metadata?.organizationId,
                        stripe_integration_settings: {
                            stripe_account_id: account.id,
                            status: StripeIntegrationStatus.ACTIVE
                        }
                    });
                }
                break;
            default:
                console.log(`Unhandled event type ${evt.type}.`);
        }

        return NextResponse.json({ message: 'Event processed successfully' }, { status: 200 });
    }
    catch (err) {
        console.log(err);
        return NextResponse.json({ error: err }, { status: 500 });
    }
}
