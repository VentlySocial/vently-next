import { EventDTO } from '@/dal/dto/event.dto';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { VentlyImage } from '@/components/vently-image';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';

interface EventTimes {
  start_date: Date;
  end_date?: Date;
}

function DateTimeDetails({ event_times }: { event_times: EventTimes }) {
  console.log("event_times", event_times)
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className='flex gap-2 items-center'>
      <Calendar className='w-[18px] h-[18px] text-[#A3A3A3]' />
      <div className='flex flex-col gap-[2px]'>
        <p className='font-medium text-[#A3A3A3]'>
          {formatDate(event_times.start_date)}
        </p>
        <p className='font-medium text-[#A3A3A3]'>{`${formatTime(
          event_times.start_date
        )} ${
          event_times.end_date ? `- ${formatTime(event_times.end_date)}` : ''
        }`}</p>
      </div>
    </div>
  );
}

function LocationDetails({ location }: { location: PhysicalLocation }) {
  return (
    <div className='flex gap-2 items-center'>
      <MapPin className='w-[18px] h-[18px] text-[#A3A3A3]' />
      <div className='flex flex-col gap-[2px]'>
        <p className='font-medium text-[#A3A3A3]'>
          {location.name}
        </p>
        <p className='font-medium text-[#A3A3A3]'>
          {location.address}, {location.city}, {location.state}
        </p>
      </div>
    </div>
  );
}

export function ConsumerEventDetails({
  event,
  organization,
}: {
  event: EventDTO;
  organization?: OrganizationDTO;
}) {
  return (
    <Card
      className={`rounded-3xl overflow-hidden bg-gradient-to-b from-gray-800 to-transparent p-1 border-0`}>
      <CardContent
        className='p-6 rounded-3xl overflow-hidden bg-gradient-to-b from-transparent to-black p-6 border-0'
        style={{ backgroundColor: event.primary_color }}>
        <div className='flex flex-col lg:flex-row gap-8 items-center'>
          {/* Event Image */}
          <div className='w-full lg:w-72 flex-shrink-0 border-2 border-black rounded-3xl'>
            <VentlyImage
              id={event.flyer_image_id ?? ''}
              alt='Event poster'
              className='w-full h-auto rounded-2xl '
            />
          </div>

<div className='flex-shrink-0'>
          {/* Event Details */}
          <div className='flex-1 space-y-8'>
            {/* Organizer */}
            {organization && (
              <div className='flex items-center gap-3'>
                <VentlyImage
                  id={organization.logo_url ?? ''}
                  alt={organization.name}
                  className='w-8 h-8 rounded-full'
                />
                <div className='flex items-center gap-2'>
                  <span className='text-white font-medium'>
                    {organization.name}
                  </span>
                </div>
              </div>
            )}

            {/* Event Title */}
            <h1 className='text-3xl lg:text-4xl font-black text-white leading-tight'>
              {event.name}
            </h1>

            {/* Date, Time & Location */}
            <div className='flex flex-col lg:flex-row gap-8'>
              <DateTimeDetails
                event_times={{
                  start_date: event.event_times.start_date,
                  end_date: event.event_times.end_date,
                }}
              />

              <LocationDetails location={event.location} />
            </div>

            {event.music_genres &&
              event.music_genres.map((genre) => (
                <Badge
                  key={genre}
                  variant='outline'
                  
                  className='border-neutral-400 text-neutral-400 bg-transparent px-4 py-2 rounded-full text-sm'>
                  {genre}
                </Badge>
              ))}
          </div></div>
        </div>
      </CardContent>
    </Card>
  );
}
