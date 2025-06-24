import { Pencil } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { LineupEntry } from '@/dal/dto/event.dto';
import LineupDrawer from './lineup-drawer';

function AddLineupButton() {
  return (
    <LineupDrawer isNew={true}>
      <button
        type="button"
        className="flex items-center justify-center w-20 h-20 rounded-full bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 transition-colors"
        aria-label="Add artist"
      >
        <span className="text-neutral-400 text-2xl font-bold">+</span>
      </button>
    </LineupDrawer>
  );
}

function LineupCard({ item }: { item: LineupEntry }) {
  return (
    <div className="flex flex-col items-center w-20">
      <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-neutral-800">
        <Image
          src={item.photo_id ?? '/mock/1.jpg'}
          alt={item.name}
          width={80}
          height={80}
          className="object-cover w-full h-full"
          loading="lazy"
        />
      </div>
      <div className="flex items-center gap-1 mt-2">
        <span className="text-xs text-neutral-100 font-medium truncate max-w-[64px]">{item.name}</span>
        <LineupDrawer isNew={false} lineupEntry={item}>
            <button
            type="button"
            className="p-1 rounded hover:bg-neutral-800 transition-colors"
            aria-label={`Edit ${item.name}`}
            >
            <Pencil className="w-3 h-3 text-neutral-400" />
            </button>
        </LineupDrawer>
      </div>
    </div>
  );
}

export function LineupTable({items}: {items: LineupEntry[]}) {
  return (
<div className='w-full border-t-1 border-neutral-800 p-6'>
      <div className='flex items-center justify-between mb-6'>
        <span className='text-neutral-400'>
        Add artist lineup to feature them on the event page
        </span>
        <LineupDrawer isNew={true}>
          <Button
            variant='outline'
            size='sm'
            className='bg-neutral-900 border-neutral-700 text-neutral-200 hover:bg-neutral-800'>
            + Add
          </Button>
        </LineupDrawer>
      </div>
      <div className='flex flex-row gap-6'>
      {items.map((lineup) => (
          <LineupCard key={lineup.id} item={lineup} />
        ))}
        <div className="flex flex-col items-center w-20">
          <AddLineupButton />
        </div>
      </div>
      </div>
  );
}

export default LineupTable;
