import { Calendar, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { EventDTO, EventStatus } from '@/dal/dto/event.dto';

export function ConsumerEventCard({evt}: {evt: EventDTO}) {

  return (
    <Card
      className={`relative py-0 bg-neutral-900 w-full overflow-hidden  transition-all duration-200 hover:shadow-[0_0_3px_rgba(255,255,255,0.3)] hover:bg-neutral-800 cursor-pointer border border-dashed border-white/40`}>
      <div className='relative'>
        <div
          className='aspect-[1200/1800] bg-cover bg-center bg-no-repeat'
          style={{ backgroundImage: `url(/mock/${evt.flyer_image_id})` }}
        />
        {(evt.status === EventStatus.DRAFT) && (
          <div className='absolute inset-0 bg-black/60' />
        )}
      </div>

      <CardContent className='p-6 flex flex-col gap-3'>
        {/* Event Title */}
        <div>
          <h3 className='text-xl font-semibold text-neutral-50 mb-1.5 leading-none truncate'>
            {evt.name}
          </h3>

          {/* Date and Time */}
          <div className='flex items-center gap-2 text-sm text-neutral-400'>
            <div className='flex items-center gap-2'>
              <Calendar className='size-4' strokeWidth={1.5} />
              <span>{evt.event_times.start_date.toLocaleDateString()}</span>
            </div>
            <div className='flex items-center gap-2'>
              <Clock className='size-4' strokeWidth={1.5} />
              <span>{evt.event_times.start_date.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

       
      </CardContent>
    </Card>
  );
}
