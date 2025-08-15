'use client'

import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin } from 'lucide-react';
import { EventResponseDTO } from '@/dal/dto/event.dto';
import { VentlyImage } from '@/components/vently-image';
import moment from 'moment';
import { useEffect, useState } from 'react';

export function ConsumerEventCardDateTime({ evt }: { evt: EventResponseDTO }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <>
      {isMounted && (
        <p className='text-sm text-muted-foreground'>{moment(evt.event_times.start_date).calendar()} @ {moment(evt.event_times.start_date).format('h:mm A')}</p>
      )}
    </>
  )
}

export function ConsumerEventCard({ evt }: { evt: EventResponseDTO }) {

  moment.updateLocale('en', {
    calendar: {
      sameDay: '[Today]',
      nextDay: '[Tomorrow]',
      nextWeek: 'dddd',
      lastDay: '[Yesterday]',
      lastWeek: '[Last] dddd',
      sameElse: 'MMM D',
    },
  });

  return (
    <Card className='relative py-0 w-full rounded-2xl no-shadow border-1 border-white/5 bg-neutral-900 text-card-foreground shadow-sm overflow-hidden transition-all duration-200 hover:shadow-[0_0_3px_rgba(255,255,255,0.3)] box-shadow-none hover:bg-neutral-800'>
      <div className='relative'>
        <VentlyImage
          id={evt.flyer_image_id || ''}
          alt='Event Image'
          keepAspectRatio={true}
          height={378}
          width={284}
          className='object-cover aspect-[3/4] w-full'
        />
        <div className='absolute top-4 left-4 flex flex-col gap-2'>
          {evt.featured ? (
            <Badge
              variant='outline'
              className='bg-purple-800 text-white h-7 px-2.5 border-purple-800 text-lg font-large'>
              Vently Pick
            </Badge>
          ) : null}
        </div>
      </div>
      <CardContent className='p-3'>
        <div className='flex flex-col gap-4'>
          <h3 className='text-base font-semibold text-card-foreground leading-tight truncate'>
            {evt.name}
          </h3>
          <Separator />
          <div className='flex flex-col gap-2'>
            <div className='flex w-full justify-between items-start'>
              <div className='flex items-start gap-2'>
                <Calendar className='h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0' />
                <ConsumerEventCardDateTime evt={evt} />
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <MapPin className='h-4 w-4 text-muted-foreground flex-shrink-0' />
              <p className='text-sm text-muted-foreground truncate'>{evt.location.name!}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
