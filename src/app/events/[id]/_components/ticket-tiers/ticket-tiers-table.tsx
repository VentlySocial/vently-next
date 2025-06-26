export const dynamic = 'force-dynamic'

import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import TicketTierDrawer from './ticket-tier-drawer';
import { TicketTier } from '@/dal/dto/event.dto';

function formatCurrency(amount: number, currency: string) {
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function TicketsTable({eventId, tickets}: {eventId: string, tickets: TicketTier[]}) {
  const newTicketTier: TicketTier = {
    id: '',
    name: '',
    description: '',
    price: null,
    capacity: null,
    number_remaining: null,
    sold: 0,
    sales_window: {
      start_date: new Date(),
      end_date: undefined,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  };

  return (
    <div className='w-full border-t-1 border-neutral-800 p-6'>
      <div className='flex items-center justify-between mb-6'>
        <span className='text-neutral-400'>
          Create different ticket types and coupons to offer flexible options
          for your attendees
        </span>
        <TicketTierDrawer eventId={eventId} isNew={true} ticketTier={newTicketTier}>
          <Button
            variant='outline'
            size='sm'
            className='bg-neutral-900 border-neutral-700 text-neutral-200 hover:bg-neutral-800'>
            + Add
          </Button>
        </TicketTierDrawer>
      </div>
      <div className='flex flex-col gap-2'>
        {tickets.map((ticket) => (
          <TicketTierDrawer eventId={eventId} key={ticket.id} isNew={false} ticketTier={ticket}>
            <div
              className='flex items-center justify-between rounded-md bg-neutral-800 hover:bg-neutral-700 transition-colors px-3 py-2 cursor-pointer'>
              <div className='flex items-center gap-3 min-w-0'>
                <span className='truncate text-sm text-neutral-100 font-medium'>
                  {ticket.name}
                </span>
                <span className='text-xs text-neutral-400 font-mono'>
                  {formatCurrency(ticket.price ?? 0, "USD")}
                </span>
              </div>
              <div className='flex items-center gap-4'>
                <span className='text-xs text-neutral-400 font-mono'>
                  {ticket.sold}/{ticket.capacity}
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='text-neutral-400 hover:text-neutral-100'
                  aria-label='More options'>
                  <MoreHorizontal className='w-4 h-4' />
                </Button>
              </div>
            </div>
          </TicketTierDrawer>
        ))}
      </div>
    </div>
  );
}

export default TicketsTable;
