'use client'

import { Calendar } from 'lucide-react';
import { Card, CardContent } from '../../../../components/ui/card';  
import { EventDTO, EventStatus } from '@/dal/dto/event.dto';
import { VentlyImage } from '@/components/vently-image';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import moment from 'moment';
import { MapPin } from 'lucide-react';
import React from 'react';

export function EventCardMVP({evt}: {evt: EventDTO}) {

  const [isMounted, setIsMounted] = React.useState(false);
  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null
  }

  return (

    <Card className={`relative py-0 w-full rounded-2xl border bg-neutral-900 text-card-foreground shadow-sm overflow-hidden transition-all duration-200 hover:shadow-[0_0_3px_rgba(255,255,255,0.3)] hover:bg-neutral-800 ${
        evt.status === EventStatus.DRAFT
          ? 'border border-dashed border-white/40'
          : 'shadow-[0_0_3px_rgba(255,255,255,0.2)]'
      }`}>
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
          {evt.is_event_series ? (
            <Badge
              variant='outline'
              className='bg-red-800 text-white h-7 px-2.5 border-red-800 text-lg font-large'>
              Series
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
                <p className='text-md text-muted-foreground' suppressHydrationWarning>
                  {moment(evt.event_times.start_date).calendar()}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <MapPin className='h-4 w-4 text-muted-foreground flex-shrink-0' />
              <p className='text-md text-muted-foreground truncate'>{evt.location.name!}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

  );
}
