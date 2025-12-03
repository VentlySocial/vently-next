'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { PrimaryColorButton } from '@/components/primary-color-button';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';
import { ConsumerEventTicketRow } from './consumer-event-ticket-row';
import CheckoutSheet from './consumer-checkout-drawer';
import { EventDTO } from '@/dal/dto/event.dto';
import { useSession } from '@/components/session-provider';
import { addRsvpForThirdPartyTicketing } from '../_actions/checkout';

export interface ThirdPartyTicketingDetails {
  provider: string;
  url: string;
}

export function ConsumerEventTickets({
  event,
  checkout_items,
  third_party_ticketing_details,
  publishableKey,
  primary_color,
}: {
  event: EventDTO;
  checkout_items: TicketCheckoutItem[];
  third_party_ticketing_details?: ThirdPartyTicketingDetails;
  primary_color: string;
  publishableKey: string;
}) {
  const { session } = useSession();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const isFreeEvent = checkout_items.every(
    (item) => item.ticket_tier.price === 0
  );
  const [totalTickets, setTotalTickets] = useState(0);
  const [checkoutItems, setCheckoutItems] =
    useState<TicketCheckoutItem[]>(checkout_items);

  useEffect(() => {
    setTotalTickets(
      checkoutItems.reduce((acc, curr) => acc + curr.quantity, 0)
    );
  }, [checkoutItems]);

  const onTicketQuantityChange = (
    item: TicketCheckoutItem,
    quantity: number
  ) => {

    let total_tickets = 0

    for (let i = 0; i < checkoutItems.length; i++) {
      if (checkoutItems[i].ticket_tier.id === item.ticket_tier.id) {
        checkoutItems[i].quantity = quantity;
      }
      total_tickets += checkoutItems[i].quantity;
    }

    setCheckoutItems(checkoutItems);
    setTotalTickets(total_tickets);
  };

  const handleThirdPartyTicketingClick = async () => {
    if (!third_party_ticketing_details?.url) return;

    // If user is logged in, add RSVP before navigating
    if (session?.userId && event.id) {
      try {
        await addRsvpForThirdPartyTicketing(event.id);
      } catch (error) {
        console.error('Error adding RSVP:', error);
        // Continue to navigate even if RSVP fails
      }
    }

    // Navigate to third-party ticketing URL
    window.open(third_party_ticketing_details.url, '_blank');
  };

  return (
    <>
      <Card className='bg-neutral-900 border-neutral-800 rounded-3xl p-0 pt-2'>
        <CardContent className='p-6'>
          <h2 className='text-2xl font-semibold text-white mb-6'>Tickets</h2>

          {!third_party_ticketing_details && (
            <>
              <div className='space-y-3'>
                {checkoutItems.map((item) => (
                  <ConsumerEventTicketRow
                    key={item.ticket_tier.id}
                    item={item}
                    onTicketQuantityChange={onTicketQuantityChange}
                  />
                ))}
              </div>
            </>
          )}

          <div className='flex justify-end mt-6'>
            {third_party_ticketing_details && (
              <div className='flex flex-col gap-2 items-end'>
                <PrimaryColorButton 
                  primaryColor={primary_color}
                  onClick={handleThirdPartyTicketingClick}
                >
                  Get Tickets
                </PrimaryColorButton>
                <div className='text-md text-neutral-400'>
                  Tickets are available via a third party ticket platform.
                </div>
              </div>
            )}
            {!third_party_ticketing_details && (
              <Button
                className='text-white px-8 w-full py-8 text-lg'
                style={{ backgroundColor: primary_color }}
                disabled={totalTickets === 0}
                onClick={() => setIsCheckoutOpen(true)}>
                {isFreeEvent ? 'Get Tickets' : 'Buy Tickets'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      <CheckoutSheet
        publishableKey={publishableKey}
        ev={event}
        state={{ items: checkoutItems }}
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
      />
    </>
  );
}
