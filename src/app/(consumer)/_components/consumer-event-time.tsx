'use client'

import Link from 'next/link';
import { ConsumerEventCard } from './consumer-event-card';
import { EventDTO } from '@/dal/dto/event.dto';

export function ConsumerEventTime({
  events,
  title,
}: {
  events: EventDTO[];
  title: string;
}) {
  if (events.length === 0) {
    return <></>;
  }

  return (
    <>
      <div className='flex flex-col gap-2 items-center md:items-start'>
        <h1 className='text-2xl py-2'>
          <span className='font-medium'>{title}</span>
        </h1>
      </div>

      <div className='flex flex-col gap-6 items-center md:items-start w-full'>
        {Array.from({ length: Math.ceil(events.length / 4) }).map(
          (_, rowIndex) => (
            <div
              key={rowIndex}
              className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full'>
              {events.slice(rowIndex * 4, (rowIndex + 1) * 4).map((event) => (
                <Link target='_blank'
                  href={event.third_party_ticketing_details ? event.third_party_ticketing_details.event_page_url ?? `/e/${event.id}` : `/e/${event.id}`}
                  key={event.id}>
                  <ConsumerEventCard evt={event} />
                </Link>
              ))}
            </div>
          )
        )}
      </div>
    </>
  );
}
