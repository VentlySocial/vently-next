import { EventCardMVP } from '@/app/(host)/events/_components/event-card-mvp';
import { EventDTO } from '@/dal/dto/event.dto';
import Image from 'next/image';
import Link from 'next/link';
import { VentlyButton } from '@/components/vently-button';
import { useRouter } from 'next/navigation';
import { PlusIcon } from 'lucide-react';

interface EventsGridProps {
  activeTab: string;
  events: EventDTO[];
}

export function EventsGrid({ activeTab, events }: EventsGridProps) {

  const router = useRouter();

  const handleAddEvent = () => {
    router.push('/events/create');
  }

  if (!events || events.length === 0) {
    return (
      <div className='space-y-6 w-full max-w-[1232px] border-1 border-gray-900 rounded-md p-4'>
      {activeTab === "Upcoming" || activeTab === "Drafts" ? (
        <div className='flex flex-col items-center justify-center h-64 gap-8 text-neutral-400 my-auto mb-20 mt-20'>
        <Image src='/no-events.png' alt='No events' width={100} height={100} />
        <p className='text-lg text-white font-bold'>{activeTab === "Upcoming" ? "Add" : "Publish"} your first event</p>
        <VentlyButton onClick={handleAddEvent}>
          <div className='flex items-center gap-2'>
            <PlusIcon className='w-4 h-4' />
            Add Event
          </div>
        </VentlyButton>
      </div>
    ) : (
      <div className='flex flex-col items-center justify-center h-64 gap-8 text-neutral-400 my-auto mt-20 mb-20'>
        <Image src='/no-events.png' alt='No events' width={100} height={100} />
        <p className='text-lg text-white font-bold'>There are no past events</p>
      </div>
    )}
    </div>
  );
}

  return (
    <div className='space-y-6 w-full max-w-[1232px] border-1 border-gray-900 rounded-md p-4'>
      {Array.from({ length: Math.ceil(events.length / 4) }).map(
        (_, rowIndex) => (
          <div
            key={rowIndex}
            className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
            {events.slice(rowIndex * 4, (rowIndex + 1) * 4).map((event) => (
              <Link href={`/events/${event.id}`} key={event.id}>
                <EventCardMVP evt={event} />
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
}
