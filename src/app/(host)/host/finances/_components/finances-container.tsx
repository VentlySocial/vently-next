'use client';

import {
  UnderlinedTabs,
  UnderlinedTabsContent,
  UnderlinedTabsList,
  UnderlinedTabsTrigger,
} from '@/components/underlined-tabs';
import { Suspense } from 'react';
import { OnboardingTab } from './tabs/onboarding-tab';
import { PayoutTab } from './tabs/payout-tab';
import { PaymentsTab } from './tabs/payments-tab';
import { FinancesSummary, FinancesSummaryStats } from './finances-summary';
import { AlertCircle, CreditCard, DollarSign, Settings } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getNotificationBannerSession } from '../_actions/finances-actions';
import { StripeConnectContainer } from '../../../../../components/stripe-connect-container';
import { DisputesTab } from './tabs/disputes-tab';

interface FinancesContainerProps {
  isOnboarded: boolean;
  publishableKey: string;
  actManagement: boolean;
  stats: FinancesSummaryStats;
}

export function FinancesContainer({
  isOnboarded,
  publishableKey,
  actManagement,
  stats,
}: FinancesContainerProps) {
  return (
    <div className='w-full  space-y-6'>
      <div className='flex flex-col gap-2'>
        <h1 className='text-3xl font-bold text-foreground'>Finances</h1>
        <p className='text-muted-foreground'>
          Manage your payment processing, payouts, and financial settings.
        </p>
      </div>

      {!isOnboarded && (
        <Alert>
          <AlertCircle className='h-4 w-4' />
          <AlertDescription>
            Complete Stripe onboarding to access payment processing, payouts,
            and financial management features.
          </AlertDescription>
        </Alert>
      )}

      <StripeConnectContainer
        publishableKey={publishableKey}
        sessionLoader={getNotificationBannerSession}>
        <FinancesSummary stats={stats} />
      </StripeConnectContainer>

      <div className='w-full'>
        <div className='lg:col-span-1'>
          <UnderlinedTabs defaultValue='overview'>
            <UnderlinedTabsList>
              <UnderlinedTabsTrigger value='overview'>
                <Settings className='h-4 w-4 mr-2' />
                Overview
              </UnderlinedTabsTrigger>
              {isOnboarded && (
                <>
                  <UnderlinedTabsTrigger value='payouts'>
                    <DollarSign className='h-4 w-4 mr-2' />
                    Payouts
                  </UnderlinedTabsTrigger>
                  <UnderlinedTabsTrigger value='payments'>
                    <CreditCard className='h-4 w-4 mr-2' />
                    Payments
                  </UnderlinedTabsTrigger>
                  <UnderlinedTabsTrigger value='disputes'>
                    <AlertCircle className='h-4 w-4 mr-2' />
                    Disputes
                  </UnderlinedTabsTrigger>
                </>
              )}
            </UnderlinedTabsList>

            <UnderlinedTabsContent value='overview'>
              <Suspense
                fallback={<div className='p-6'>Loading onboarding...</div>}>
                <OnboardingTab publishableKey={publishableKey} actManagement={actManagement} />
              </Suspense>
            </UnderlinedTabsContent>

            {isOnboarded && (
              <>
                <UnderlinedTabsContent value='payouts'>
                  <Suspense
                    fallback={<div className='p-6'>Loading payouts...</div>}>
                    <PayoutTab publishableKey={publishableKey} />
                  </Suspense>
                </UnderlinedTabsContent>

                <UnderlinedTabsContent value='payments'>
                  <Suspense
                    fallback={<div className='p-6'>Loading payments...</div>}>
                    <PaymentsTab publishableKey={publishableKey} />
                  </Suspense>
                </UnderlinedTabsContent>

                <UnderlinedTabsContent value='disputes'>
                  <Suspense
                    fallback={<div className='p-6'>Loading disputes...</div>}>
                    <DisputesTab publishableKey={publishableKey} />
                  </Suspense>
                </UnderlinedTabsContent>
              </>
            )}
          </UnderlinedTabs>
        </div>
      </div>
    </div>
  );
}
