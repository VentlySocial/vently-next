import { Calendar, Clock } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Progress } from './ui/progress';
import { cn } from '@/lib/utils';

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
      className={cn(
        'event-card',
        'w-full h-[700px] py-0',
        {
          'event-card--draft': isDraft,
          'event-card--past': isPast,
        }
      )}
    >
      {/* Event Image */}
      <div className="relative">
        <div
          className="aspect-[1200/1800] bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(/mock/${image})` }}
        />
        {(isDraft || isPast) && (
          <div className="absolute inset-0 bg-black/60" />
        )}
      </div>

      <CardContent className="p-6 flex flex-col gap-3">
        {/* Event Title and Date/Time */}
        <div className="space-y-1.5">
          <h3 className="text-xl font-semibold text-card-foreground leading-tight truncate">
            {title}
          </h3>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-4" strokeWidth={1.5} />
              <span>{date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="size-4" strokeWidth={1.5} />
              <span>{time}</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border w-full" />

        {/* Guest Count and Progress */}
        <div className="space-y-1.5 py-6">
          <h4 className="text-base font-semibold text-card-foreground">
            {isDraft ? '—' : guestCount} Guests
          </h4>
          <Progress 
            value={progressValue} 
            className="h-2" 
          />
          {!isPast && (
            <p className="text-sm text-muted-foreground">
              {remainingSeats} seats remaining
            </p>
          )}
        </div>

        {/* Revenue Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Revenue</p>
            <p className="text-base font-semibold text-card-foreground">
              {isDraft ? '—' : revenue}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Pending Payout</p>
            <p className="text-base font-semibold text-card-foreground">
              {isDraft ? '—' : pendingPayout}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
