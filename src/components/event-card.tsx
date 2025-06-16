import { Calendar, Clock } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Progress } from './ui/progress';

interface EventCardProps {
  title: string;
  date: string;
  time: string;
  image: string;
  guestCount: number;
  maxGuests: number;
  remainingSeats: number;
  revenue: string;
  pendingPayout: string;
  isDraft: boolean;
  isPast: boolean;
}

export function EventCard({
  title,
  date,
  time,
  image,
  guestCount,
  maxGuests,
  remainingSeats,
  revenue,
  pendingPayout,
  isDraft,
  isPast,
}: EventCardProps) {
  const progressValue = (guestCount / maxGuests) * 100;

  return (
    <Card
      className={`relative py-0 bg-neutral-900 w-full h-[700px] overflow-hidden  transition-all duration-200 hover:shadow-[0_0_3px_rgba(255,255,255,0.3)] hover:bg-neutral-800 cursor-pointer ${
        isDraft
          ? 'border border-dashed border-white/40'
          : 'shadow-[0_0_3px_rgba(255,255,255,0.2)]'
      }`}>
      <div className='relative'>
        <div
          className='aspect-[1200/1800] bg-cover bg-center bg-no-repeat'
          style={{ backgroundImage: `url(/mock/${image})` }}
        />
        {(isDraft || isPast) && (
          <div className='absolute inset-0 bg-black/60' />
        )}
      </div>

      <CardContent className='p-6 flex flex-col gap-3'>
        {/* Event Title */}
        <div>
          <h3 className='text-xl font-semibold text-neutral-50 mb-1.5 leading-none truncate'>
            {title}
          </h3>

          {/* Date and Time */}
          <div className='flex items-center gap-2 text-sm text-neutral-400'>
            <div className='flex items-center gap-2'>
              <Calendar className='size-4' strokeWidth={1.5} />
              <span>{date}</span>
            </div>
            <div className='flex items-center gap-2'>
              <Clock className='size-4' strokeWidth={1.5} />
              <span>{time}</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className='h-px bg-white/10 w-full' />
        {/* Guest Count and Progress */}
        <div className='space-y-1.5 py-6'>
          <h4 className='text-base font-semibold text-neutral-50'>
            {isDraft ? '-' : guestCount} Guests
          </h4>
          <Progress value={progressValue} className='h-2 bg-neutral-600' />
          { !isPast && (
            <p className='text-sm text-neutral-400'>
              {remainingSeats} seats remaining
            </p>
          )}
        </div>

        {/* Revenue Stats */}
        <div className='flex gap-3'>
          <div className='flex-1'>
            <p className='text-sm text-neutral-400 mb-1'>Revenue</p>
            <p className='text-base font-semibold text-neutral-200'>
              {isDraft ? '-' : revenue}
            </p>
          </div>
          <div className='flex-1'>
            <p className='text-sm text-neutral-400 mb-1'>Pending Payout</p>
            <p className='text-base font-semibold text-neutral-200'>
              {isDraft ? '-' : pendingPayout}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
