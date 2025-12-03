import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { organizationService, ticketsService, transactionService, attendeeService } from "@/dal/services";
import { StripeIntegrationStatus } from "@/dal/dto/organization.dto";
import { TransactionStatus } from "@/dal/dto/transactions.dto";
import { eventService } from "@/dal/services";
import { config } from "@/configs/config";
import { emailService } from "@/infrastructure/aws/emails";

export async function POST(req: NextRequest) {
    try {
        let evt = req.body as unknown as Stripe.Event;
        
        if (config.stripe.webhookSecret) {
            // Get the signature sent by Stripe
            const signature = req.headers.get('stripe-signature');
            if (!signature) {
                return NextResponse.json({ error: 'No signature found' }, { status: 400 });
            }
            try {
              const body = await req.text();
              evt = Stripe.webhooks.constructEvent(
                body,
                signature,
                config.stripe.actWebhookSecret
              );
            } catch (err) {
              console.log(`⚠️  Webhook signature verification failed.`, err);
              return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
            }
          }

        switch (evt.type) {
            case 'checkout.session.async_payment_succeeded':
            case 'checkout.session.completed':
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

                                const tickets = await ticketsService.purchaseTickets(transactionId, [
                                    {
                                        ticket_tier_id: detail.ticket_tier_id,
                                        quantity: detail.quantity,
                                    }
                                ]);

                                emailService.sendConfirmationEmail(tickets);
                            }
                        }
                        
                        // Add RSVP if user exists
                        const attendee = await attendeeService.getAttendeeById(transaction.attendee_id);
                        if (attendee?.user_id) {
                            await eventService.addRsvp(eventId, attendee.user_id);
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
                        id: account.metadata?.organization_id,
                        stripe_integration_settings: {
                            stripe_account_id: account.id,
                            status: StripeIntegrationStatus.PENDING_APPROVAL
                        }
                    });
                }
                if (account.charges_enabled) {
                    await organizationService.updateOrganization({
                        id: account.metadata?.organization_id,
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
