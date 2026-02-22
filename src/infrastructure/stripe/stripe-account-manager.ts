import 'server-only'

import { config } from "@/configs/config";
import Stripe from "stripe";
import { eventService, organizationService } from "@/dal/services";
import { StripeIntegrationStatus } from "@/dal/dto/organization.dto";
import { TicketCheckoutItem } from "@/dal/dto/ticket-checkout-item.dto";
import { logger } from "@/lib/logger";

export async function organizationHasSellerAccount(organizationId: string) {
    try {
        const organization = await organizationService.getOrganizationById(organizationId);
        return organization?.stripe_integration_settings !== undefined
    } catch (error) {
        logger.api.error('Error checking seller account', { action: 'stripe-has-seller-account' }, {
            organizationId,
            error: error instanceof Error ? error.message : String(error),
        });
        return false;
    }
}

export async function getStripeAccountForOrganization(organizationId: string) {
    try {
        const organization = await organizationService.getOrganizationById(organizationId);
        return organization?.stripe_integration_settings?.stripe_account_id;
    } catch (error) {
        logger.api.error('Error getting stripe account for organization', { action: 'stripe-get-account' }, {
            organizationId,
            error: error instanceof Error ? error.message : String(error),
        });
        return undefined;
    }
}

export async function createStripeAccountForOrganization(organizationId: string) {
    try {
        const stripe = new Stripe(config.stripe.apiKey, { apiVersion: '2026-01-28.clover', typescript: true });

        const organization = await organizationService.getOrganizationById(organizationId);

        if (!organization) {
            throw new Error("Organization not found");
        }

        if (organization.stripe_integration_settings !== undefined) {
            return organization.stripe_integration_settings.stripe_account_id;
        }

        const account = await stripe.accounts.create({
            controller: {
                stripe_dashboard: {
                    type: "none",
                },
                fees: {
                    payer: "application"
                },
                losses: {
                    payments: "application"
                },
                requirement_collection: "application",
            },
            metadata: {
                organization_id: organizationId,
                id: organizationId
            },
            business_profile: {
                url: "https://www.vently.com/o/" + organization?.username.replace("@", "") || organizationId,
            },
            capabilities: {
                transfers: { requested: true },
                card_payments: { requested: true }
            },
            settings: {
                payments: {
                    statement_descriptor: organization?.name.length < 6 ? organization?.name + " tix" : organization?.name.slice(0, 10),
                },
                card_payments: {
                    statement_descriptor_prefix: organization?.name.length < 6 ? organization?.name + " tix" : organization?.name.slice(0, 10)
                }
            },
            country: "US",
        });

        organization.stripe_integration_settings = {
            stripe_account_id: account.id,
            status: StripeIntegrationStatus.ONBOARDING
        };

        await organizationService.updateOrganization(organization);

        return account.id;
    } catch (error) {
        logger.api.error('Error creating stripe account for organization', { action: 'stripe-create-account' }, {
            organizationId,
            error: error instanceof Error ? error.message : String(error),
        });
        return undefined;
    }
}

export enum StripeAccountSessionUI {
    ONBOARDING = "onboarding",
    NOTIFICATION_BANNER = "notification_banner",
    PAYOUTS = "payouts",
    PAYMENTS = "payments",
    DISPUTES = "disputes",
}

export async function getPendingPayoutAmount(organizationId: string) {
    try {
        const stripe = new Stripe(config.stripe.apiKey, { apiVersion: '2026-01-28.clover', typescript: true });
        const account = await getStripeAccountForOrganization(organizationId);
        if (!account) {
            throw new Error("No stripe account found for organization");
        }

        let totalPending = 0;
        let hasMore = true;
        let startingAfter: string | undefined = undefined;

        // Paginate through all pending payouts
        while (hasMore) {
            const payouts: Stripe.Response<Stripe.ApiList<Stripe.Payout>> = await stripe.payouts.list({
                limit: 100,
                status: "pending",
                starting_after: startingAfter,
            }, {
                stripeAccount: account,
            });

            totalPending += payouts.data.reduce((acc, payout) => acc + payout.amount, 0);

            hasMore = payouts.has_more;
            if (payouts.data.length > 0) {
                startingAfter = payouts.data[payouts.data.length - 1].id;
            }
        }

        return totalPending / 100;
    } catch (error) {
        logger.api.error('Error getting pending payout amount', { action: 'stripe-pending-payout' }, {
            organizationId,
            error: error instanceof Error ? error.message : String(error),
        });
        return 0;
    }
}

export async function getTotalRevenue(organizationId: string) {
    try {
        const stripe = new Stripe(config.stripe.apiKey, { apiVersion: '2026-01-28.clover', typescript: true });
        const account = await getStripeAccountForOrganization(organizationId);
        if (!account) {
            throw new Error("No stripe account found for organization");
        }

        let totalRevenue = 0;
        let hasMore = true;
        let startingAfter: string | undefined = undefined;

        // Paginate through all balance transactions to get complete revenue
        while (hasMore) {
            const transactions: Stripe.Response<Stripe.ApiList<Stripe.BalanceTransaction>> = await stripe.balanceTransactions.list({
                limit: 100,
                starting_after: startingAfter,
            }, {
                stripeAccount: account,
            });

            // Sum charge transactions (gross revenue) - exclude refunds, payouts, transfers, etc.
            const chargeTransactions = transactions.data.filter(
                (tx: Stripe.BalanceTransaction) => tx.type === 'charge' && tx.status === 'available'
            );
            
            // Use 'amount' for gross revenue (what customers paid)
            totalRevenue += chargeTransactions.reduce((acc: number, transaction: Stripe.BalanceTransaction) => acc + transaction.amount, 0);

            hasMore = transactions.has_more;
            if (transactions.data.length > 0) {
                startingAfter = transactions.data[transactions.data.length - 1].id;
            }
        }

        return totalRevenue / 100;
    } catch (error) {
        logger.api.error('Error getting total revenue', { action: 'stripe-total-revenue' }, {
            organizationId,
            error: error instanceof Error ? error.message : String(error),
        });
        return 0;
    }
}

export async function getAccountSessionForOrganization(organizationId: string, ui: StripeAccountSessionUI) {

    try {
        const stripe = new Stripe(config.stripe.apiKey, { apiVersion: '2026-01-28.clover', typescript: true });
        const account = await createStripeAccountForOrganization(organizationId);

        if (!account) {
            throw new Error("No stripe account found for organization");
        }

        let components: Stripe.AccountSessionCreateParams.Components | undefined = undefined;

        switch (ui) {
            case "onboarding":
                components = {
                    account_management: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        }
                    },
                    account_onboarding: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        }
                    }
                }
                break;
            case "notification_banner":
                components = {
                    notification_banner: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        }
                    }
                }
                break;
            case "payouts":
                components = {
                    payouts: {
                        enabled: true,
                        features: {
                            instant_payouts: true,
                            standard_payouts: true,
                            edit_payout_schedule: true,
                            external_account_collection: true,
                        }
                    }
                }
                break;
            case "payments":
                components = {
                    payments: {
                        enabled: true,
                        features: {
                            refund_management: true,
                            dispute_management: true,
                            capture_payments: true,
                            destination_on_behalf_of_charge_management: true,
                        }
                    }
                }
                break;
            case "disputes":
                components = {
                    disputes_list: {
                        enabled: true,
                        features: {
                            refund_management: true,
                            dispute_management: true,
                            capture_payments: true,
                            destination_on_behalf_of_charge_management: true,
                        }
                    }
                }
                break;
        }

        if (!components) {
            throw new Error("Invalid UI query string parameter");
        }

        const accountSession = await stripe.accountSessions.create({
            account: account!,
            components: components,
        });

        return accountSession.client_secret;
    } catch (error) {
        logger.api.error('Stripe API error creating account session', { action: 'stripe-account-session' }, {
            organizationId,
            ui,
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
}

export async function createStripeCheckoutSession(userId: string, eventId: string, transactionId: string, items: TicketCheckoutItem[]) {
    try {
        const stripe = new Stripe(config.stripe.apiKey, { apiVersion: '2026-01-28.clover', typescript: true });
        const event = await eventService.getEventById(eventId);
        if (!event) {
            throw new Error("Event not found");
        }

        const organization = await organizationService.getOrganizationById(event.organization_id);
        if (!organization) {
            throw new Error("Organization not found");
        }

        const account = await createStripeAccountForOrganization(organization.id!);

        if (!account) {
            throw new Error("No stripe account found for organization");
        }

        const lineItems = items.map((item) => ({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.ticket_tier.name,
                },
                unit_amount: ((item.ticket_tier.price ?? 0) * 100)
            },
            quantity: item.quantity,
        }));

        const totalPrice = lineItems.reduce((acc, item) => acc + item.price_data.unit_amount * item.quantity, 0);

        const applicationFee = totalPrice * 0.08 + 100;

        const session = await stripe.checkout.sessions.create({
            return_url: 'https://www.vently.com/tickets?eventId=' + eventId,
            line_items: lineItems,
            mode: 'payment',
            ui_mode: 'custom',
            metadata: {
                event_id: eventId,
                organization_id: organization.id!,
                transaction_id: transactionId,
                user_id: userId,
            },
            payment_intent_data: {
                application_fee_amount: applicationFee,
                transfer_data: {
                    destination: account,
                }
            }
        });

        return session.client_secret ?? "";
    } catch (error) {
        logger.api.error('Error creating stripe checkout session', { action: 'stripe-checkout-session' }, {
            eventId,
            userId,
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
}