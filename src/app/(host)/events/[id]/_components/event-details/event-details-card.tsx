'use client';

import { Button } from '@/components/ui/button';
import { EventSeriesType, EventStatus } from '@/dal/dto/event.dto';
import DraftBadge from './draft-badge';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import {
  Calendar,
  MoreVertical,
  Pen,
  TrashIcon,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import Link from 'next/link';
import { getImageUrl } from '@/lib/images';
import { useRouter } from 'next/navigation';
import { deleteEvent } from '../../_actions/event-actions';
import LiveBadge from './live-badge';
import { VentlyImage } from '@/components/vently-image';
import SeriesBadge from './series-badge';

interface EventDetailsCardProps {
  id: string;
  name: string;
  image_url: string | null;
  description: string;
  event_times: {
    start_date: Date;
    end_date: Date | null;
    timezone: string;
  };
  status: EventStatus;
  location: PhysicalLocation;
  is_series: boolean;
  series_type: EventSeriesType;
  selected_days: number[];
}

interface DeleteEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: () => void;
}

function Poster({ image_url }: { image_url: string | null }) {
  return (
    <div
      className='bg-center bg-cover bg-no-repeat h-[220px] relative rounded-[14px] shrink-0 w-[164px] standard-glow'
      data-name='Poster'
      style={{
        backgroundImage: `url('${
          getImageUrl(image_url || '') || '/images/event-poster.png'
        }')`,
      }}></div>
  );
}

function EventTitle({ name }: { name: string }) {
  return (
    <div className='relative shrink-0' data-name='Typography / H3'>
      <div className='flex flex-row gap-2 items-center justify-start p-0 relative'>
        <div className='text-left text-wrap text-2xl font-semibold'>
          <p>{name}</p>
        </div>
      </div>
    </div>
  );
}

function MoreMenu({
  children,
  onOpenChange,
}: {
  children: React.ReactNode;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          className='cursor-pointer text-red-400'
          onClick={() => onOpenChange(true)}>
          <TrashIcon className='mr-2 size-4 text-red-400' />
          <span>Delete Event</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EditButton({ id }: { id: string }) {
  return (
    <Link href={`/events/${id}/edit`}>
      <Button
        variant='outline'
        className='standard-card-button border-none cursor-pointer'>
        <div className='relative shrink-0 size-4 mr-2' data-name='Icon / Pen'>
          <Pen className='size-4' />
        </div>
        Edit
      </Button>
    </Link>
  );
}

function DeleteEventDialog({
  open,
  onOpenChange,
  onConfirm,
}: DeleteEventDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='bg-neutral-950 border-[rgba(255,255,255,0.01)] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] rounded-[10px] max-w-md'>
        <AlertDialogHeader className='space-y-2'>
          <AlertDialogTitle className="font-['Geist:SemiBold',_sans-serif] font-semibold text-[18px] text-red-400 leading-[28px]">
            Delete Event
          </AlertDialogTitle>
          <AlertDialogDescription className="font-['Geist:Regular',_sans-serif] font-normal text-[14px] text-neutral-400 leading-[20px]">
            This will permanently delete your event
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className='flex flex-row gap-2 justify-end'>
          <AlertDialogCancel asChild>
            <Button
              variant='outline'
              size='sm'
              className="bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.02)] text-neutral-50 hover:bg-[rgba(255,255,255,0.1)] font-['Geist:Medium',_sans-serif] font-medium">
              Cancel
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              size='sm'
              className="bg-red-400 hover:bg-red-500 text-neutral-900 font-['Geist:Medium',_sans-serif] font-medium"
              onClick={onConfirm}>
              Delete
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function MoreOptionsButton({ onDelete }: { onDelete: () => void }) {
  const [open, setOpen] = React.useState(false);
  
  
  
  return (
    <>
      <MoreMenu onOpenChange={setOpen}>
        <button className='relative shrink-0 size-6 text-neutral-50 hover:text-neutral-300'>
          <MoreVertical className='size-full' />
        </button>
      </MoreMenu>
      <DeleteEventDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={onDelete}
      />
    </>
  );
}

const DateTimeDetails = ({
  event_times,
  is_series,
  series_type,
  selected_days
}: {
  event_times: EventDetailsCardProps['event_times'];
  is_series: boolean;
  series_type: EventSeriesType;
  selected_days: number[];
}) => {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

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

const daysOfWeek = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

  const formatSelectedDaysOfWeek = (days: number[]) => {
    return days.map(day => daysOfWeek[day as keyof typeof daysOfWeek]).join(', ');
  };

  if (!isMounted) {
    return null;
  }

  return (
    <div className='flex gap-4'>
      <Calendar className='w-[22px] h-[22px] text-[#A3A3A3]' />
      <div className='flex flex-col gap-[4px]'>
        <p
          className='font-sans text-sm font-medium text-[#A3A3A3]'
          suppressHydrationWarning>
          {formatDate(event_times.start_date)}
        </p>
        <p className='font-sans text-sm font-medium text-[#A3A3A3]'>{`${formatTime(
          event_times.start_date
        )}`}</p>
        {is_series && (
          <p className='font-sans text-sm font-medium text-[#A3A3A3]'>
           {series_type === EventSeriesType.WEEKLY ? ( <> 
            <span>Repeats weekly on </span> {formatSelectedDaysOfWeek(selected_days)}
            </>
           ) : ( <>
            <span>Repeats monthly on </span> {formatSelectedDaysOfWeek(selected_days)}
            </>
           )}
          </p>
        )}
      </div>
    </div>
  );
};

function LocationDetails({ location }: { location: PhysicalLocation }) {
  return (
    <div className='flex gap-4'>
      <MapPin className='w-[22px] h-[22px] text-[#A3A3A3]' />
      <div className='flex flex-col gap-[4px]'>
        <p className='font-sans text-sm font-medium text-[#A3A3A3]'>
          {location.name ?? location.address}
        </p>
        <p className='font-sans text-sm font-medium text-[#A3A3A3]'>
          {location.name &&
            location.address &&
            location.city &&
            `${location.address}, ${location.city}`}
          {!location.name &&
            location.city &&
            location.state &&
            `${location.city} ${location.state}`}
        </p>
      </div>
    </div>
  );
}

function EventDescription({ description }: { description: string }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [showMoreButton, setShowMoreButton] = React.useState(false);
  const descriptionRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const checkOverflow = () => {
      if (descriptionRef.current) {
        const element = descriptionRef.current;
        const isOverflowing = element.scrollHeight > element.clientHeight;
        setShowMoreButton(isOverflowing);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [description]);

  return (
    <div className="w-full mt-4" data-name="Event Description">
      <div className="flex flex-col items-start gap-2">
        <div
          ref={descriptionRef}
          className={`text-[14px] text-left text-neutral-400 font-medium leading-[20px] w-full ${!isExpanded ? 'line-clamp-3' : ''}`}
        >
          {description}
        </div>
        {showMoreButton && (
          <button
            type="button"
            className="text-white hover:text-neutral-300 text-sm flex items-center gap-1 pt-1.5"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Show less' : 'Show more'}
            <span className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
              <ChevronDown className="size-[15px]" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function EventDetailsCard({
  id,
  name,
  image_url,
  description,
  event_times,
  status,
  location,
  is_series,
  series_type,
  selected_days
}: EventDetailsCardProps) {
  const router = useRouter();

  const handleDelete = async () => {
    await deleteEvent(id);
    router.push('/events');
  };

  return (
    <>
      <div className='p-2 w-full flex flex-col gap-4 md:hidden'>
        <div className='relative'>
          <VentlyImage
            id={image_url! || '/create-event-flyer.png'}
            alt='Event Image'
            keepAspectRatio={true}
            height={378}
            width={284}
            className='object-cover aspect-[3/4] w-full'
          />
        </div>
        <div className='flex flex-row gap-2 items-center justify-between'>
          <div className='flex flex-row gap-2 items-center'>
            <EventTitle name={name} />
            {status === EventStatus.DRAFT && <DraftBadge status={status} />}
            {status === EventStatus.ACTIVE && <LiveBadge status={status} />}
            {is_series && <SeriesBadge />}
          </div>
          <div>
            <div className='box-border content-stretch flex flex-row items-center justify-start p-0 relative gap-2'>
              <EditButton id={id} />
              <MoreOptionsButton onDelete={handleDelete} />
            </div>
          </div>
        </div>
        <div className='flex flex-col gap-2'>
          <div className='flex flex-row gap-2 md:gap-[36px] justify-between'>
            <DateTimeDetails event_times={event_times} is_series={is_series} series_type={series_type} selected_days={selected_days} />
            <LocationDetails location={location} />
          </div>
          <EventDescription description={description} />
        </div>
      </div>
      <div
        className="bg-neutral-900 relative rounded-2xl w-full mx-auto border border-neutral-800 p-4 hidden md:block"
        data-name="Event Details Card"
      >
        <div className="flex flex-row gap-6 items-start w-full">
          <div>
            <Poster image_url={image_url} />
          </div>
          <div className="flex flex-col gap-2 min-h-[220px] w-full">
            {/* Event Header */}
            <div className="flex flex-col gap-2 w-full">
              <div className="flex flex-row items-center justify-between w-full">
                <div className="flex flex-row gap-2 items-center w-full max-w-[772px]">
                  <EventTitle name={name} />
                  {status === EventStatus.DRAFT && <DraftBadge status={status} />}
                  {status === EventStatus.ACTIVE && <LiveBadge status={status} />}
                  {is_series && <SeriesBadge />}
                </div>
                <div className="opacity-60 flex flex-row items-center gap-2">
                  <EditButton id={id} />
                  <MoreOptionsButton onDelete={handleDelete} />
                </div>
              </div>
              {/* Date and Location */}
              <div className="flex flex-row gap-9">
                <DateTimeDetails event_times={event_times} is_series={is_series} series_type={series_type} selected_days={selected_days} />
                <LocationDetails location={location} />
              </div>
            </div>
            {/* Event Description */}
            <EventDescription description={description} />
          </div>
        </div>
        <div className="absolute border border-[rgba(255,255,255,0.01)] border-solid inset-0 pointer-events-none rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]" />
      </div>
    </>
  );
}
