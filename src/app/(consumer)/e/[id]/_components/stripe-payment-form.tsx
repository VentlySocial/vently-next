'use client';

import { StripeCheckoutContainer } from '@/components/stripe-checkout-container';
import { getCheckoutSession } from '../_actions/checkout';
import { PaymentElement, useCheckout } from '@stripe/react-stripe-js';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';

interface StripeCheckoutComponentProps {
  eventId: string;
  publishableKey: string;
  items: TicketCheckoutItem[]
}


export function InnerPaymentForm() {


    const checkout = useCheckout();

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const result = await checkout.confirm();
        console.log(result);
    };

    return (
       
            <form onSubmit={handleSubmit}>
          <PaymentElement />
          <button type="submit">Submit</button>
        </form>
      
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
      publishableKey={publishableKey}
    >
        <InnerPaymentForm />
    </StripeCheckoutContainer>
  );
}
