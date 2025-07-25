'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PrimaryColorButton } from '@/components/primary-color-button';
import { TicketCheckoutItem } from './consumer-event-page-container';
import { ConsumerEventTicketRow } from './consumer-event-ticket-row';
import CheckoutSheet from './consumer-checkout-drawer';
import { EventDTO } from '@/dal/dto/event.dto';

export interface ThirdPartyTicketingDetails {
  provider: string;
  url: string;
}

export function ConsumerEventTickets({
  event,
  checkout_items,
  third_party_ticketing_details,
  primary_color,
}: {
  event: EventDTO;
  checkout_items: TicketCheckoutItem[];
  third_party_ticketing_details?: ThirdPartyTicketingDetails;
  primary_color: string;
}) {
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
    setCheckoutItems(
      checkoutItems.map((item) =>
        item.ticket_tier.id === item.ticket_tier.id
          ? { ...item, quantity }
          : item
      )
    );
  };

  return (
    <>
      <Card className='bg-neutral-900 border-neutral-800 rounded-3xl p-2 pt-2'>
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

                <div className='flex flex-col items-end gap-6 mr-6'>
                  <div className='flex flex-row gap-2'>
                    <span className='font-bold'>Total:</span>
                    <span className='font-bold'>
                      {checkoutItems
                        .reduce(
                          (acc, curr) =>
                            acc + curr.quantity * (curr.ticket_tier.price ?? 0),
                          0
                        )
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className='flex justify-end mt-6'>
            {third_party_ticketing_details && (
              <div className='flex flex-col gap-2 items-end'>
                <Link href={third_party_ticketing_details.url}>
                  <PrimaryColorButton primaryColor={primary_color}>
                    Get Tickets
                  </PrimaryColorButton>
                </Link>
                <div className='text-md text-neutral-400'>
                  Tickets are available via a third party ticket platform.
                </div>
              </div>
            )}
            {!third_party_ticketing_details && (
              <Button
                className='text-white px-8'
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
        ev={event}
        state={{ items: checkoutItems }}
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
      />
    </>
  );
}
