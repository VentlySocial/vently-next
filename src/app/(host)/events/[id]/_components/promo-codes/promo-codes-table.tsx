export const dynamic = 'force-dynamic'

import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import PromoCodeDrawer from './promo-code-drawer';
import { PromoCode, TicketTier } from '@/dal/dto/event.dto';

function PromoCodeRow({
  p,
  ticketTiers,
}: {
  p: PromoCode;
  ticketTiers: TicketTier[];
}) {
  return (
    <div
      key={p.id}
      className='flex items-center justify-between rounded-md bg-neutral-800 hover:bg-neutral-700 transition-colors px-3 py-2 cursor-pointer'>
      <div className='flex items-center gap-3 min-w-0'>
        <span className='truncate text-sm text-neutral-100 font-medium'>
          {p.code}
        </span>
        <span className='text-xs text-neutral-400 font-mono'>
          {p.discount_type === 'percentage'
            ? `${p.discount_value}% off`
            : `$${p.discount_value} off`}
        </span>
      </div>
      <div className='flex items-center gap-4'>
        <span className='text-xs text-neutral-400 font-mono'>
          {p.uses}/{p.max_uses}
        </span>
        <PromoCodeDrawer isNew={false} promoCode={p} ticketTiers={ticketTiers}>
          <Button
            variant='ghost'
            size='icon'
            className='text-neutral-400 hover:text-neutral-100'
            aria-label='More options'>
            <MoreHorizontal className='w-4 h-4' />
          </Button>
        </PromoCodeDrawer>
      </div>
    </div>
  );
}

export function PromoCodesTable({
  promoCodes,
  ticketTiers,
}: {
  promoCodes: PromoCode[];
  ticketTiers: TicketTier[];
}) {
  const newPromoCode = {
    id: '',
    code: '',
    discount_type: 'percentage' as 'percentage' | 'fixed_amount',
    discount_value: 0,
    max_uses: 0,
    uses: 0,
  };
  return (
    <div className='w-full border-t-1 border-neutral-800 p-6'>
      <div className='flex items-center justify-between mb-6'>
        <span className='text-neutral-400'>
          Create different coupon types to offer deals to attendees
        </span>
        <PromoCodeDrawer
          isNew={true}
          promoCode={newPromoCode}
          ticketTiers={ticketTiers}>
          <Button
            variant='outline'
            size='sm'
            className='bg-neutral-900 border-neutral-700 text-neutral-200 hover:bg-neutral-800'>
            + Add
          </Button>
        </PromoCodeDrawer>
      </div>
      <div className='flex flex-col gap-2'>
         {promoCodes.length > 0 ? promoCodes.map((p) => (
          <PromoCodeRow key={p.id} p={p} ticketTiers={ticketTiers} />
        )) : (
          <div className='text-neutral-400 text-sm'>
            No promo codes found
          </div>
        )}
      </div>
    </div>
  );
}

export default PromoCodesTable;
