'use server';

import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { organizationService } from '@/dal/services';
import { FinancesContainer } from './_components/finances-container';
import { config } from '@/configs/config';
import { StripeIntegrationStatus } from '@/dal/dto/organization.dto';
import { FinancesSummaryStats } from './_components/finances-summary';
import { eventService } from '@/dal/services/event-service';
import { getStats } from './_actions/finances-actions';
import { EventStatus } from '@/dal/dto/event.dto';

export const dynamic = 'force-dynamic';

export default async function FinancesPage() {
  const session = await getSession();
  
  if (!session || !session.currentHostOrganizationId) {
    redirect('/login');
  }

  const organization = await organizationService.getOrganizationById(
    session.currentHostOrganizationId
  );
  
  if (!organization) {
    redirect('/login');
  }

  if (!organization.allow_stripe) {
    redirect('/host/settings');
  }

  const finStats = await getStats(organization.id!);

  const allEvents = (await eventService.getOrganizationEvents(organization.id!))

  const financesSummaryStats: FinancesSummaryStats = {
    totalRevenue: finStats.totalRevenue,
    pendingPayouts: finStats.pendingPayoutAmount,
    totalEvents: allEvents.length,
    activeEvents: allEvents.filter(e=>e.status === EventStatus.ACTIVE).length,
    revenueChange: 0,
    payoutChange: 0,
    onboardingStatus: organization.stripe_integration_settings?.status || StripeIntegrationStatus.UNKNOWN
  }

  return (
    <main className='flex flex-col items-center w-full max-w-[1232px] mx-auto py-10 px-4'>
      <section className='flex flex-col items-start w-full gap-6'>
         <FinancesContainer 
          isOnboarded={!!organization.stripe_integration_settings && organization.stripe_integration_settings.status === StripeIntegrationStatus.ACTIVE}
          publishableKey={config.stripe.publishableKey}
          stats={financesSummaryStats}
          actManagement={organization.stripe_integration_settings?.status === StripeIntegrationStatus.PENDING_APPROVAL || organization.stripe_integration_settings?.status === StripeIntegrationStatus.ACTIVE}
                 />
      </section>
    </main> 
  );
}
