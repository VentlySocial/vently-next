import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';

interface PromoCode {
  id: string;
  code: string;
  description: string;
  usage: string;
}

const promoCodes: PromoCode[] = [
  {
    id: '1',
    code: 'EXTRA50',
    description: '$50 off',
    usage: '23/25',
  },
  {
    id: '2',
    code: 'EXTRA50',
    description: '$50 off',
    usage: '23/25',
  },
  {
    id: '3',
    code: 'EXTRA50',
    description: '$50 off',
    usage: '23/25',
  },
];

export function PromoCodesTable() {
  return (
    <div className="w-full bg-neutral-950 rounded-lg border border-neutral-800 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-neutral-400">
          Create different coupon types to offer deals to attendees
        </span>
        <Button
          variant="outline"
          size="sm"
          className="bg-neutral-900 border-neutral-700 text-neutral-200 hover:bg-neutral-800"
        >
          + Add
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        {promoCodes.map((promo) => (
          <div
            key={promo.id}
            className="flex items-center justify-between rounded-md bg-neutral-900 hover:bg-neutral-800 transition-colors px-3 py-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="truncate text-sm text-neutral-100 font-medium">{promo.code}</span>
              <span className="text-xs text-neutral-400 font-mono">
                {promo.description}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-neutral-400 font-mono">
                {promo.usage}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="text-neutral-400 hover:text-neutral-100"
                aria-label="More options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PromoCodesTable;
