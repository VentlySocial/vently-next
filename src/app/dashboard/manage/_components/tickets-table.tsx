import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import AddTicketDrawer from './add-ticket-drawer';

interface Ticket {
  id: string;
  name: string;
  price: number;
  currency: string;
  sold: number;
  total: number;
}

const tickets: Ticket[] = [
  {
    id: '1',
    name: 'Early Bird',
    price: 65,
    currency: 'USD',
    sold: 23,
    total: 25,
  },
  { id: '2', name: 'GA', price: 50, currency: 'USD', sold: 120, total: 250 },
  { id: '3', name: 'VIP', price: 85, currency: 'USD', sold: 0, total: 100 },
  {
    id: '4',
    name: 'Bottle Service',
    price: 850,
    currency: 'USD',
    sold: 0,
    total: 10,
  },
];

function formatCurrency(amount: number, currency: string) {
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function TicketsTable() {
  return (
    <div className='w-full border-t-1 border-neutral-800 p-6'>
      <div className='flex items-center justify-between mb-6'>
        <span className='text-neutral-400'>
          Create different ticket types and coupons to offer flexible options
          for your attendees
        </span>
        <AddTicketDrawer>
          <Button
            variant='outline'
            size='sm'
            className='bg-neutral-900 border-neutral-700 text-neutral-200 hover:bg-neutral-800'>
            + Add
          </Button>
        </AddTicketDrawer>
      </div>
      <div className='flex flex-col gap-2'>
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className='flex items-center justify-between rounded-md bg-neutral-800 hover:bg-neutral-700 transition-colors px-3 py-2 cursor-pointer'>
            <div className='flex items-center gap-3 min-w-0'>
              <span className='truncate text-sm text-neutral-100 font-medium'>
                {ticket.name}
              </span>
              <span className='text-xs text-neutral-400 font-mono'>
                {formatCurrency(ticket.price, ticket.currency)}
              </span>
            </div>
            <div className='flex items-center gap-4'>
              <span className='text-xs text-neutral-400 font-mono'>
                {ticket.sold}/{ticket.total}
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
        ))}
      </div>
    </div>
  );
}

export default TicketsTable;
