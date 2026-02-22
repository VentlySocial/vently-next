'use client';

import { StripeCheckoutContainer } from '@/components/stripe-checkout-container';
import { checkout, getCheckoutSession, saveEmail } from '../_actions/checkout';
import { PaymentElement, useCheckout } from '@stripe/react-stripe-js/checkout';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';
import { SheetFooter } from '@/components/ui/sheet';
import { VentlyButton } from '@/components/vently-button';
import { useEffect, useState } from 'react';
import { useSession } from '@/components/session-provider';
import { cn } from '@/lib/utils';

interface StripeCheckoutComponentProps {
  eventId: string;
  publishableKey: string;
  items: TicketCheckoutItem[];
  onSuccess: (isNewAttemdee: boolean) => void;
}

export function InnerPaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useSession();
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const useCheckoutResult = useCheckout();
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (user?.email && user.email.length > 0) {
      setShowEmail(false);
      setEmail(user.email);
    } else {
      setShowEmail(true);
      setEmail(null);
    }
  }, [user]);

  const handleSubmit = async () => {
    if (useCheckoutResult.type !== 'success') return;

    setIsPending(true);
    try {
      if (showEmail && email && email.length > 0) {
        await saveEmail(email);
      }
      await useCheckoutResult.checkout.updateEmail(email ?? '');
      const result = await useCheckoutResult.checkout.confirm({
        email: email ?? undefined,
      });
      if (result && result.type === 'error') {
        throw new Error(result.error.message);
      }
      if (result && result.type === 'success') {
        onSuccess();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className='flex flex-col gap-2 w-full rounded-md'>
          <PaymentElement
            options={{
              fields: {
                billingDetails: {
                  email: 'auto',
                },
              },
            }}
          />

          {showEmail && (
            <div className='bg-[#FFFFFF0C] p-4'>
              <input
                autoComplete='off'
                value={email ?? ''}
                onChange={(e) => setEmail(e.target.value)}
                className={cn(
                  'border-1 border-none bg-[#FFFFFF0C] placeholder:text-neutral-200 p-4 w-full rounded-md'
                )}
                placeholder='Email address'
              />
              <p className='text-muted-foreground text-sm mb-2 mt-2 text-italic'>
                We need your email address to send you a receipt and any other
                important information about your order.
              </p>
            </div>
          )}
        </div>
      </form>
      <SheetFooter className='p-0'>
        <VentlyButton
          className='w-full h-11'
          onClick={handleSubmit}
          disabled={isPending || useCheckoutResult.type !== 'success'}>
          {isPending ? 'Processing...' : 'Checkout'}
        </VentlyButton>
      </SheetFooter>
    </>
  );
}

export function StripePaymentForm({
  eventId,
  publishableKey,
  items,
  onSuccess,
}: StripeCheckoutComponentProps) {
  const [isNewAttendee, setIsNewAttendee] = useState(false);

  const loadClientId = async () => {
    const result = await getCheckoutSession(eventId, items);
    if (result.success) {
      setIsNewAttendee(result.isNewAttendee);
      return result.clientId ?? '';
    }
    return '';
  };

  const handleSuccess = async (isNewAttendee: boolean) => {
    await checkout(eventId, items);
    await onSuccess(isNewAttendee);
  };

  return (
    <StripeCheckoutContainer
      sessionLoader={loadClientId}
      publishableKey={publishableKey}>
      <InnerPaymentForm onSuccess={() => handleSuccess(isNewAttendee)} />
    </StripeCheckoutContainer>
  );
}
