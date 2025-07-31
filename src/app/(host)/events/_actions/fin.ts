"use server"

import { getPendingPayoutAmount, getStripeAccountForOrganization, getTotalRevenue } from "@/infrastructure/stripe/stripe-account-manager";

export async function getStats(organizationId: string) {

    try {
        const accountId = await getStripeAccountForOrganization(organizationId);
        if (!accountId) {
            return { pendingPayoutAmount: -1, totalRevenue: -1 };
        }

        const pendingPayoutAmount = await getPendingPayoutAmount(organizationId);
        const totalRevenue = await getTotalRevenue(organizationId);
        return { pendingPayoutAmount, totalRevenue };
    }
    catch (error) {
        console.error('Error getting stats:', error);
        return { pendingPayoutAmount: -1, totalRevenue: -1 };
    }
}