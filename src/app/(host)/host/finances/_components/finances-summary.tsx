'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StripeIntegrationStatus } from '@/dal/dto/organization.dto';
import { ConnectNotificationBanner } from '@stripe/react-connect-js';

interface FinancesSummaryProps {
  stats: FinancesSummaryStats;
}

export interface FinancesSummaryStats {
  totalRevenue: number;
  pendingPayouts: number;
  totalEvents: number;
  activeEvents: number;
  revenueChange: number;
  payoutChange: number;
  onboardingStatus: StripeIntegrationStatus;
}

export function FinancesSummary({ stats }: FinancesSummaryProps) {

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <> 
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
      <Card className='bg-muted'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{formatCurrency(stats.totalRevenue)}</div>
        </CardContent>
      </Card>

      <Card className='bg-muted'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Pending Payouts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{formatCurrency(stats.pendingPayouts)}</div>
        </CardContent>
      </Card>

      <Card className='bg-muted'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.totalEvents}</div>
          <p className='text-xs text-muted-foreground'>
            {stats.activeEvents} currently active
          </p>
        </CardContent>
      </Card>

      <Card className='bg-muted'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Payments Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            {stats.onboardingStatus === StripeIntegrationStatus.UNKNOWN ? 'Onboarding' : stats.onboardingStatus.charAt(0).toUpperCase() + stats.onboardingStatus.slice(1)}
          </div>
        
        </CardContent>
      </Card>
    </div>
    <div><ConnectNotificationBanner /></div>
    </>
  );
} 