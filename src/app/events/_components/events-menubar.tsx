import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { VentlyButton } from '@/components/vently-button';

interface MenubarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function EventsMenubar({ activeTab, onTabChange }: MenubarProps) {
  const tabs = ['Upcoming', 'Past', 'Drafts'];

  return (
    <div className='flex items-center justify-between w-full max-w-[1232px]'>
      {/* Filter Tabs */}
      <div className='bg-transparent rounded-lg shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] flex items-center gap-1'>
        {tabs.map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? 'secondary' : 'ghost'}
            size='sm'
            onClick={() => onTabChange(tab)}
            className={`h-9 px-3 py-1 rounded-sm ${
              activeTab === tab
                ? 'bg-neutral-800 text-neutral-50 border border-[rgba(255,255,255,0.02)]'
                : 'text-neutral-400 hover:text-neutral-50'
            }`}>
            {tab}
          </Button>
        ))}
      </div>

      {/* Create Event Button */}
      <Link href='/events/create'>
      <VentlyButton>

      <Plus className='size-5 mr-1' strokeWidth={2} />
      Create Event
      </VentlyButton>
      </Link>
    </div>
  );
}
