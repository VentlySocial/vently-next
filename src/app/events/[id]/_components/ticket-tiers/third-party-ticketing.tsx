"use client";

export const dynamic = 'force-dynamic'

import { EventDTO } from '@/dal/dto/event.dto';


export function ThirdPartyTicketing({evt}: {evt: EventDTO}) {
  

  return (
    <div className='w-full border-t-1 border-neutral-800 p-6'>
      <div className='flex items-center justify-between mb-6'>
        <span className='text-neutral-400'>
          This event is using a third party ticketing platform.
        </span>
    
      </div>
      <div className='flex flex-col gap-2'>
        <div className='flex items-center justify-between rounded-md bg-neutral-800 hover:bg-neutral-700 transition-colors px-3 py-2 cursor-pointer' onClick={() => window.open(evt.third_party_ticketing_details?.event_page_url, '_blank')}>
          <span className='truncate text-sm text-neutral-100 font-medium'>
            {evt.third_party_ticketing_details?.event_page_url}
          </span>
        </div>
      </div>
    </div>
  );
}

export default ThirdPartyTicketing;
