'use client';

import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { StripeSession } from '../../_actions/finances-actions';
import { StripeConnectContainer } from '../../../../../../components/stripe-connect-container';

export function StripeConnectTab({
  children,
  sessionLoader,
  publishableKey,
}: {
  children: React.ReactNode;
  sessionLoader: (organizationId: string) => Promise<StripeSession>;
  publishableKey: string;
}) {

  return (
    <div className='w-full space-y-6'>
      <Card>
        <CardContent className='space-y-4'>
         <StripeConnectContainer sessionLoader={sessionLoader} publishableKey={publishableKey}>
          {children}
         </StripeConnectContainer>
        </CardContent>
      </Card>
    </div>
  );
}
