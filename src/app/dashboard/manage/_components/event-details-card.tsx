'use client'

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EventStatus } from "@/dal/dto/event.dto";
import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { Calendar, CircleDashed, MoreVertical, ShareIcon, Pen, TrashIcon, CopyIcon, MapPin, ChevronDown } from "lucide-react";
import React from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface EventDetailsCardProps {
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
}

interface DeleteEventDialogProps {
  children: React.ReactNode;
  onConfirm?: () => void;
}

function Poster({ image_url }: { image_url: string | null }) {
  return (
    <div
      className="bg-center bg-cover bg-no-repeat h-[220px] relative rounded-[14px] shrink-0 w-[164px] standard-glow"
      data-name="Poster"
      style={{ backgroundImage: `url('${image_url || '/images/event-poster.png'}')` }}
    >
    </div>
  );
}

function EventTitle({ name }: { name: string }) {
  return (
    <div className="relative shrink-0" data-name="Typography / H3">
      <div className="flex flex-row gap-2 items-center justify-start p-0 relative">
        <div className="text-left text-wrap text-2xl font-semibold">
          <p>
            {name}
          </p>
        </div>
      </div>
    </div>
  );
}

function MoreMenu({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-50'>
        <DropdownMenuItem className='cursor-pointer'>
          <ShareIcon className='mr-2 size-4' />
          <span>Share Event</span>
        </DropdownMenuItem>
        <DropdownMenuItem className='cursor-pointer'>
          <CopyIcon className='mr-2 size-4' />
          <span>Duplicate Event</span>
        </DropdownMenuItem>
        <DeleteEventDialog>
          <DropdownMenuItem
            className='cursor-pointer text-red-400'>
            <TrashIcon className='mr-2 size-4 text-red-400' />
            <span>Delete Event</span>
          </DropdownMenuItem>
        </DeleteEventDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


function DraftBadge({ status }: { status: EventStatus }) {
  if (status !== EventStatus.DRAFT) return null;
  
  return (
    <Badge variant="outline" className="bg-neutral-800 border-dashed border-neutral-400 text-white">
      <CircleDashed className="size-3 mr-1" />
      Draft
    </Badge>
  );
}

function EditButton() {
  return (
    <Button variant="outline" className="standard-card-button">
      <div className="relative shrink-0 size-4 mr-2" data-name="Icon / Pen">
        <Pen className="size-4" />
      </div>
      Edit
    </Button>
  );
}

function DeleteEventDialog({ children, onConfirm }: DeleteEventDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-neutral-950 border-[rgba(255,255,255,0.01)] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] rounded-[10px] max-w-md">
        <AlertDialogHeader className="space-y-2">
          <AlertDialogTitle className="font-['Geist:SemiBold',_sans-serif] font-semibold text-[18px] text-red-400 leading-[28px]">
            Delete Event
          </AlertDialogTitle>
          <AlertDialogDescription className="font-['Geist:Regular',_sans-serif] font-normal text-[14px] text-neutral-400 leading-[20px]">
            This will permanently delete your event
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-row gap-2 justify-end">
          <AlertDialogCancel asChild>
            <Button 
              variant="outline" 
              size="sm"
              className="bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.02)] text-neutral-50 hover:bg-[rgba(255,255,255,0.1)] font-['Geist:Medium',_sans-serif] font-medium"
            >
              Cancel
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button 
              size="sm"
              className="bg-red-400 hover:bg-red-500 text-neutral-900 font-['Geist:Medium',_sans-serif] font-medium"
              onClick={onConfirm}
            >
              Delete
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function MoreOptionsButton() {
  return (
    <MoreMenu>
      <button className="relative shrink-0 size-6 text-neutral-50 hover:text-neutral-300">
        <MoreVertical className="size-full" />
      </button>
    </MoreMenu>
  );
}

function EventDetails({ event_times }: { event_times: EventDetailsCardProps['event_times'] }) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div data-name="Event Details">
      <div className="flex flex-row gap-2">
        <div className="relative mt-3 shrink-0 size-6" data-name="Icon / Calendar">
          <Calendar className="size-full text-neutral-400" />
        </div>
        <div className="relative shrink-0 w-[155px]">
          <div className="flex flex-col gap-1">
            <div className="relative shrink-0 w-full">
              <p className="block leading-[20px]">{formatDate(event_times.start_date)}</p>
            </div>
            <div className="relative shrink-0 w-full">
              <p className="block leading-[20px]">{`${formatTime(event_times.start_date)} - ${event_times.end_date ? formatTime(event_times.end_date) : ''}`}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LocationDetails({ location }: { location: PhysicalLocation }) {
  return (
    <div className="relative shrink-0" data-name="Event Details">
      <div className="box-border content-stretch flex flex-row gap-2 items-start justify-start p-0 relative">
        <div className="relative mt-3 shrink-0 size-6" data-name="Icon / MapPin">
          <MapPin className="size-full text-neutral-400" />
        </div>
        <div className="relative shrink-0 w-[155px]">
          <div className="box-border content-stretch flex flex-col font-normal gap-1 items-start justify-start leading-[0] p-0 relative text-[14px] text-left text-neutral-400 w-[155px]">
            <div
              className="min-w-full relative shrink-0"
              style={{ width: "min-content" }}
            >
              <p className="block leading-[20px]">{location.address}</p>
            </div>
            <div className="relative shrink-0 text-nowrap">
              <p className="block leading-[20px] whitespace-pre">
                {`${location.address}, ${location.city}, ${location.state}`}
              </p>
            </div>
          </div>
        </div>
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
    <div
      className="basis-0 grow min-h-px min-w-px relative shrink-0 w-full mt-4"
      data-name="Event Description"
    >
      <div className="box-border content-stretch flex flex-col items-start justify-between overflow-clip p-0 relative size-full">
        <div
          className="basis-0 grow min-h-px min-w-px relative shrink-0 w-full"
          data-name="Typography / H3"
        >
          <div className="overflow-clip relative size-full">
            <div className="box-border content-stretch flex flex-row gap-2 items-start justify-start pb-3 pt-0 px-0 relative size-full">
              <div 
                ref={descriptionRef}
                className={`basis-0 font-medium grow leading-[20px] min-h-px min-w-px relative shrink-0 text-[14px] text-left text-neutral-400 ${
                  !isExpanded ? 'line-clamp-3' : ''
                }`}
              >
                <p className="block mb-0">{description}</p>
              </div>
            </div>
          </div>
        </div>
        {showMoreButton && (
          <button 
            className="relative rounded-sm shrink-0 text-white hover:text-neutral-300"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <div className="flex flex-row items-center overflow-clip relative size-full">
              <div className="box-border content-stretch flex flex-row gap-1 items-center justify-start pb-0 pt-1.5 px-0 relative">
                <div className="font-normal leading-[0] overflow-ellipsis overflow-hidden relative shrink-0 text-[14px] text-left text-nowrap">
                  <p className="[text-overflow:inherit] block leading-[20px] overflow-inherit whitespace-pre">
                    {isExpanded ? 'Show less' : 'Show more'}
                  </p>
                </div>
                <div className={`relative shrink-0 size-[15px] transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                  <ChevronDown className="block size-full" />
                </div>
              </div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}

export default function EventDetailsCard({
  name,
  image_url,
  description,
  event_times,
  status,
  location
}: EventDetailsCardProps) {
  return (
    <div
      className="bg-neutral-900 relative rounded-2xl size-full w-full mx-auto border-1 border-neutral-800 p-2"
      data-name="Event Details Card"
    >
      <div className="max-w-inherit relative size-full">
        <div className="box-border content-stretch flex flex-col gap-2 items-start justify-start max-w-inherit overflow-clip p-[16px] relative size-full">
          <div className="relative shrink-0 w-full">
            <div className="box-border content-stretch flex flex-row gap-6 items-start justify-start p-0 relative w-full">
              <Poster image_url={image_url} />
              <div className="basis-0 grow h-[220px] min-h-px min-w-px relative shrink-0">
                <div className="box-border content-stretch flex flex-col gap-1.5 h-[220px] items-start justify-start p-0 relative w-full">
                  {/* Event Header */}
                  <div className="relative shrink-0 w-full">
                    <div className="box-border content-stretch flex flex-col gap-2 items-start justify-start p-0 relative w-full">
                      <div className="relative shrink-0 w-full">
                        <div className="box-border content-stretch flex flex-row items-start justify-between p-0 relative w-full">
                          <div className="relative shrink-0 w-[772px]">
                            <div className="box-border content-stretch flex flex-row gap-2 items-center justify-start p-0 relative w-[772px]">
                              <EventTitle name={name} />
                              <DraftBadge status={status} />
                            </div>
                          </div>
                          <div className="opacity-60 relative shrink-0">
                            <div className="box-border content-stretch flex flex-row items-center justify-start p-0 relative gap-2">
                              <EditButton />
                              <MoreOptionsButton />
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* Date and Location */}
                      <div className="relative shrink-0">
                        <div className="box-border content-stretch flex flex-row gap-9 items-start justify-start p-0 relative">
                          <EventDetails event_times={event_times} />
                          <LocationDetails location={location} />
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Event Description */}
                  <EventDescription description={description} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute border border-[rgba(255,255,255,0.01)] border-solid inset-0 pointer-events-none rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]" />
    </div>
  );
}