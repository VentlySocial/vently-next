"use server";

import { getSession } from '@/lib/session/web-session';
import { getAccountSessionForOrganization, getPendingPayoutAmount, getTotalRevenue, StripeAccountSessionUI } from '@/infrastructure/stripe/stripe-account-manager';
import { organizationHasSellerAccount } from '@/infrastructure/stripe/stripe-account-manager';
import { config } from '@/configs/config';

export interface StripeSession {
  clientSecret?: string;
  publishableKey?: string;
  success: boolean;
  error?: string;
}

export async function getOnboardingSession(organizationId: string) : Promise<StripeSession> {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId)) {
    throw new Error('User does not have access to this organization');
  }

  try {
    const clientSecret = await getAccountSessionForOrganization(organizationId, StripeAccountSessionUI.ONBOARDING);
    return { clientSecret, publishableKey: config.stripe.publishableKey, success: true };
  } catch (error) {
    console.error('Error getting onboarding session:', error);
    return { success: false, error: 'Failed to create onboarding session' };
  }
}

export async function getPayoutsSession(organizationId: string) : Promise<StripeSession> {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId)) {
    throw new Error('User does not have access to this organization');
  }

  try {
    const clientSecret = await getAccountSessionForOrganization(organizationId, StripeAccountSessionUI.PAYOUTS);
    return { clientSecret, publishableKey: config.stripe.publishableKey, success: true };
  } catch (error) {
    console.error('Error getting payouts session:', error);
    return { success: false, error: 'Failed to create payouts session' };
  }
}

export async function getDisputesSession(organizationId: string) : Promise<StripeSession> {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId)) {
    throw new Error('User does not have access to this organization');
  }

  try {
    const clientSecret = await getAccountSessionForOrganization(organizationId, StripeAccountSessionUI.DISPUTES);
    return { clientSecret, publishableKey: config.stripe.publishableKey, success: true };
  } catch (error) {
    console.error('Error getting payouts session:', error);
    return { success: false, error: 'Failed to create payouts session' };
  }
}

export async function getStats(organizationId: string) {
  const pendingPayoutAmount = await getPendingPayoutAmount(organizationId);
  const totalRevenue = await getTotalRevenue(organizationId);
  return { pendingPayoutAmount, totalRevenue };
}

export async function getPaymentsSession(organizationId: string) : Promise<StripeSession> {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId)) {
    throw new Error('User does not have access to this organization');
  }

  try {
    const clientSecret = await getAccountSessionForOrganization(organizationId, StripeAccountSessionUI.PAYMENTS);
    return { clientSecret, publishableKey: config.stripe.publishableKey, success: true };
  } catch (error) {
    console.error('Error getting payments session:', error);
    return { success: false, error: 'Failed to create payments session' };
  }
}

export async function getNotificationBannerSession(organizationId: string) : Promise<StripeSession> {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId)) {
    throw new Error('User does not have access to this organization');
  }

  try {
    const clientSecret = await getAccountSessionForOrganization(organizationId, StripeAccountSessionUI.NOTIFICATION_BANNER);
    return { clientSecret, publishableKey: config.stripe.publishableKey, success: true };
  } catch (error) {
    console.error('Error getting notification banner session:', error);
    return { success: false, error: 'Failed to create notification banner session' };
  }
}

export async function checkOrganizationStripeStatus(organizationId: string) : Promise<boolean> {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId)) {
    throw new Error('User does not have access to this organization');
  }

  try {
    const hasStripeAccount = await organizationHasSellerAccount(organizationId);
    return hasStripeAccount;
  } catch (error) {
    console.error('Error checking organization stripe status:', error);
    throw new Error('Failed to check stripe status');
  }
} 