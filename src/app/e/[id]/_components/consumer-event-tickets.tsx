'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TicketTier } from '@/dal/dto/event.dto';
import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { PrimaryColorButton } from '@/components/primary-color-button';

export interface ThirdPartyTicketingDetails {
  provider: string;
  url: string;
}

export function ConsumerEventTickets({
  ticket_tiers,
  third_party_ticketing_details,
  primary_color,
}: {
  ticket_tiers: TicketTier[];
  third_party_ticketing_details?: ThirdPartyTicketingDetails;
  primary_color: string;
}) {
  const [ticketQuantities, setTicketQuantities] = useState<
    Record<string, number>
  >({});
  const [totalTickets, setTotalTickets] = useState(0);

  useEffect(() => {
    setTotalTickets(
      Object.values(ticketQuantities).reduce((acc, curr) => acc + curr, 0)
    );
  }, [ticketQuantities]);

  const addTicketQuantity = (ticket_tier_id: string) => {
    const ticket_tier = ticket_tiers.find((tier) => tier.id === ticket_tier_id);
    if (!ticket_tier) return;

    const current_quantity = ticketQuantities[ticket_tier_id] ?? 0;

    if (ticket_tier.capacity && current_quantity >= ticket_tier.capacity)
      return;

    ticketQuantities[ticket_tier_id] = current_quantity + 1;

    setTicketQuantities(ticketQuantities);
  };

  const removeTicketQuantity = (ticket_tier_id: string) => {
    const current_quantity = ticketQuantities[ticket_tier_id] ?? 0;
    if (current_quantity === 0) return;

    ticketQuantities[ticket_tier_id] = current_quantity - 1;
    setTicketQuantities(ticketQuantities);
  };

  return (
    <Card className='bg-neutral-900 border-neutral-800 rounded-3xl'>
      <CardContent className='p-6'>
        <h2 className='text-2xl font-semibold text-white mb-6'>Tickets</h2>

        {!third_party_ticketing_details && (
          <>
            <div className='space-y-3'>
              {ticket_tiers.map((ticket) => (
                <div
                  key={ticket.id}
                  className='bg-black rounded-xl p-4 flex items-center justify-between'>
                  <div className='flex-1'>
                    <h3 className='text-xl font-semibold text-neutral-400'>
                      {ticket.name}
                    </h3>
                    <p className='text-lg text-neutral-400'>
                      {ticket.description}
                    </p>
                  </div>

                  <div className='flex items-center gap-6'>
                    <span className='text-xl font-medium text-neutral-400'>
                      ${ticket.price?.toFixed(2)}
                    </span>

                    <div className='flex items-center gap-6'>
                      <Button
                        variant='secondary'
                        size='icon'
                        className='h-9 w-9 bg-neutral-800'
                        onClick={() => removeTicketQuantity(ticket.id)}
                        disabled={ticketQuantities[ticket.id] === 0}>
                        <Minus className='h-4 w-4' />
                      </Button>

                      <span className='text-lg font-semibold text-white w-8 text-center'>
                        {ticketQuantities[ticket.id] ?? 0}
                      </span>

                      <Button
                        variant='secondary'
                        size='icon'
                        className='h-9 w-9 bg-neutral-800'
                        onClick={() => addTicketQuantity(ticket.id)}>
                        <Plus className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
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
          </div></div>
          )}
          {!third_party_ticketing_details && (
            <Button
              className='text-white px-8'
              style={{ backgroundColor: primary_color }}
              disabled={totalTickets === 0}>
              Buy Tickets
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
