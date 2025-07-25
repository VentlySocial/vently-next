import { Button } from '@/components/ui/button';
import { Minus } from 'lucide-react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { TicketCheckoutItem } from './consumer-event-page-container';

export function ConsumerEventTicketRow({
  item,
  onTicketQuantityChange,
}: {
  item: TicketCheckoutItem;
  onTicketQuantityChange: (item: TicketCheckoutItem, quantity: number) => void;
}) {
  const [ticketQuantities, setTicketQuantities] = useState<number>(
    item.quantity
  );

  const addTicketQuantity = () => {
    if (item.ticket_tier.capacity && ticketQuantities >= item.ticket_tier.capacity)
      return;

    const new_quantity = ticketQuantities + 1;

    setTicketQuantities(new_quantity);
    onTicketQuantityChange(item, new_quantity);
  };

  const removeTicketQuantity = () => {
    if (ticketQuantities === 0) return;

    const new_quantity = ticketQuantities - 1;  

    setTicketQuantities(new_quantity);
    onTicketQuantityChange(item, new_quantity);
  };

  return (
    <div
      key={item.ticket_tier.id}
      className='bg-black rounded-xl p-4 flex items-center justify-between'>
      <div className='flex-1'>
        <h3 className='text-xl font-semibold text-neutral-400'>
          {item.ticket_tier.name}
        </h3>
        <p className='text-lg text-neutral-400'>
          {item.ticket_tier.description}
        </p>
      </div>

      <div className='flex items-center gap-6'>
        {item.ticket_tier.price && item.ticket_tier.price > 0 ? (<span className='text-xl font-medium text-neutral-400'>
          ${item.ticket_tier.price?.toFixed(2)}
        </span>) : (<span className='text-xl font-medium text-neutral-400'>
          Free
        </span>)}

        <div className='flex items-center gap-6'>
          <Button
            variant='secondary'
            size='icon'
            className='h-9 w-9 bg-neutral-800'
            onClick={() => removeTicketQuantity()}
            disabled={ticketQuantities === 0}>
            <Minus className='h-4 w-4' />
          </Button>

          <span className='text-lg font-semibold text-white w-8 text-center'>
            {ticketQuantities}
          </span>

          <Button
            variant='secondary'
            size='icon'
            className='h-9 w-9 bg-neutral-800'
            onClick={() => addTicketQuantity()}>
            <Plus className='h-4 w-4' />
          </Button>
        </div>
      </div>
    </div>
  );
}
