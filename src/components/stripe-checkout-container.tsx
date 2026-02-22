'use client';

import { CheckoutProvider } from '@stripe/react-stripe-js/checkout';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadStripe, StripeCheckoutOptions } from '@stripe/stripe-js';

export function StripeCheckoutContainer({
  children,
  sessionLoader,
  publishableKey,
}: {
  children: React.ReactNode;
  sessionLoader: () => Promise<string>;
  publishableKey: string;
}) {
  const [mounted, setMounted] = useState(false);

  const fetchClientSecret = useCallback(async () => {
    const result = await sessionLoader();
    return result;
  }, [sessionLoader]);

  const loadStripeLib = useMemo(async () => {
    return await loadStripe(publishableKey);
  }, [publishableKey]);

  useEffect(() => {
    setMounted(true);
  }, []);

  function buildOptions(): StripeCheckoutOptions {
    return {
      clientSecret: fetchClientSecret(),
      elementsOptions: {
        appearance: {
          theme: 'night',
          variables: {
            colorBackground: '#FFFFFF0C',
            iconColor: '#FFFFFF',
            logoColor: '#FFFFFF',
            tabIconColor: '#FFFFFF',
            blockLogoColor: '#FFFFFF',
            colorPrimary: '#FFFFFF',
            colorText: '#000000',
            colorTextPlaceholder: '#cccccc',
            colorTextSecondary: '#cccccc',
          },
          rules: {
            '.AccordionItem': {
              border: 'none',
              boxShadow: 'none',
            },
            '.Label': {
              color: '#FFFFFF',
            },
            '.Label--empty': {
              color: '#FFFFFF',
            },
            '.Input': {
              border: 'none',
              boxShadow: 'none',
              color: '#FFFFFF',
              backgroundColor: '#FFFFFF0C',
            },
            '.Dropdown': {
              border: 'none',
              boxShadow: 'none',
              color: '#FFFFFF',
            },
            '.DropdownItem': {
              color: '#ffffff',
            },
            '.DropdownItem:active': {
              color: '#ffffff',
            },
            '.DropdownItem--highlight': {
              color: '#ffffff',
            },
          },
        },
      },
    };
  }

  return (
    mounted && (
      <CheckoutProvider stripe={loadStripeLib} options={buildOptions()}>
        {children}
      </CheckoutProvider>
    )
  );
}
