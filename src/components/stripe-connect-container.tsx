'use client';

import { useSession } from '@/components/session-provider';
import {
  StripeConnectInstance,
  loadConnectAndInitialize,
} from '@stripe/connect-js';
import { ConnectComponentsProvider } from '@stripe/react-connect-js';
import { useEffect, useState } from 'react';
import { StripeSession } from '../app/(host)/host/finances/_actions/finances-actions';

export function StripeConnectContainer({
  children,
  sessionLoader,
  publishableKey,
}: {
  children: React.ReactNode;
  sessionLoader: (organizationId: string) => Promise<StripeSession>;
  publishableKey: string;
}) {
  const { organization } = useSession();
  const [connectInstance, setConnectInstance] =
    useState<StripeConnectInstance | null>(null);

  useEffect(() => {
    setConnectInstance(
      loadConnectAndInitialize({
        publishableKey: publishableKey,
        fetchClientSecret: async () => {
          const result = await sessionLoader(organization!.id!);
          return result.clientSecret!;
        },
        appearance: {
          variables: {
            colorPrimary: '#0085FF',
            colorText: '#ffffff',
            colorBackground: '#0a0a0a',
            buttonSecondaryColorBackground: '#2B3039',
            buttonSecondaryColorText: '#C9CED8',
            colorSecondaryText: '#8C99AD',
            actionSecondaryColorText: '#C9CED8',
            actionSecondaryTextDecorationColor: '#C9CED8',
            colorBorder: '#2B3039',
            colorDanger: '#F23154',
            badgeNeutralColorBackground: '#1B1E25',
            badgeNeutralColorBorder: '#2B3039',
            badgeNeutralColorText: '#8C99AD',
            badgeSuccessColorBackground: '#152207',
            badgeSuccessColorBorder: '#20360C',
            badgeSuccessColorText: '#3EAE20',
            badgeWarningColorBackground: '#400A00',
            badgeWarningColorBorder: '#5F1400',
            badgeWarningColorText: '#F27400',
            badgeDangerColorBackground: '#420320',
            badgeDangerColorBorder: '#61092D',
            badgeDangerColorText: '#F46B7D',
            offsetBackgroundColor: '#1B1E25',
            formBackgroundColor: '#0a0a0a',
            overlayBackdropColor: 'rgba(0,0,0,0.5)',
          },
        },
      })
    );
  }, [organization, sessionLoader, publishableKey]);

  return (
    connectInstance && (
      <ConnectComponentsProvider connectInstance={connectInstance}>
        {children}
      </ConnectComponentsProvider>
    )
  );
}
