'use client';

import { StripeCheckoutContainer } from '@/components/stripe-checkout-container';
import { getCheckoutSession, saveEmail } from '../_actions/checkout';
import { PaymentElement, useCheckout } from '@stripe/react-stripe-js';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';
import { SheetFooter } from '@/components/ui/sheet';
import { VentlyButton } from '@/components/vently-button';
import { useEffect, useState } from 'react';
import { useSession } from '@/components/session-provider';
import { cn } from '@/lib/utils';
import { LightInput } from '@/components/ui/input-light';
import { FormFieldLight } from '@/components/forms/form-field-light';

interface StripeCheckoutComponentProps {
  eventId: string;
  publishableKey: string;
  items: TicketCheckoutItem[];
}

export function InnerPaymentForm() {
  const { user } = useSession();
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const checkout = useCheckout();

  useEffect(() => {
    if (user?.email && user.email.length > 0) {
      setShowEmail(true);
      setEmail(user.email);
    } else {
      setShowEmail(true);
      setEmail(null);
    }
  }, [user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (showEmail && email && email.length > 0) {
      await saveEmail(email);
    }

    const result = await checkout.confirm({
      email: email ?? undefined,
    });

    if (result && result.type === 'success') {
      
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
      <div className='flex flex-col gap-2 w-full p-4 rounded-md'>
        <PaymentElement options={{fields: {
          billingDetails: {
            email: 'auto',
          },
        }}} />

{ showEmail && (
    
       <div className='bg-white p-4'>
      
      <FormFieldLight 
      label="Email address" 
      className={cn(
        'vently-input light-input'
      )}
    >
      <LightInput
        autoComplete="off"
        value={email ?? ''}
        onChange={(e) => setEmail(e.target.value)}
        className={cn(
          'bg-white text-black border-1 border-neutral-300 placeholder:text-neutral-600'
        )}
        placeholder="Enter email address"
      />
    </FormFieldLight>
    <p className='text-neutral-900 text-sm mb-2 mt-2 text-italic'>
            We need this email to send you a receipt and any other important information about your order.
        </p>
    </div>
        )}
        </div>
      </form>
      <SheetFooter className='p-0'>
        <VentlyButton
          className='w-full h-11'
          onClick={async () => await checkout.confirm()}>
          Checkout
        </VentlyButton>
      </SheetFooter>
    </>
  );
}

export function StripePaymentForm({
  eventId,
  publishableKey,
  items,
}: StripeCheckoutComponentProps) {
  return (
    <StripeCheckoutContainer
      sessionLoader={async () => await getCheckoutSession(eventId, items)}
      publishableKey={publishableKey}>
      <InnerPaymentForm />
    </StripeCheckoutContainer>
  );
}
