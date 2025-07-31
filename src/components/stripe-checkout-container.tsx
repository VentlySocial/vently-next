'use client';

import { CheckoutProvider } from '@stripe/react-stripe-js';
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
      fetchClientSecret: fetchClientSecret,
      elementsOptions: {
        appearance: {
          theme: 'stripe'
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
