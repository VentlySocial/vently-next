'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Plus } from 'lucide-react';
import { createEvent } from '../_actions/dev-events-actions';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { MusicGenres } from '@/dal/dto/event.dto';
import { UploadButton } from '@/components/upload-button';
import { DatePicker } from '@/components/date-picker';
import { TimePicker } from '@/components/time-picker';
import { VentlyButton } from '@/components/vently-button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState, useCallback, useEffect } from 'react';

interface FormState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

interface EventFormData {
  name: string;
  genres: string;
  start_date: string;
  flyer_image_id: string;
  platform: string;
  ticket_url: string;
  location: string;
}

export function DevCreateEvent({ onChange }: { onChange: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('/create-event.jpg');
  const [imageId, setImageId] = useState<string>('');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState<Date>(() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  });
  const [endTime, setEndTime] = useState<Date>(() => {
    const now = new Date();
    now.setHours(14, 0, 0, 0);
    return now;
  });
  const [timeError, setTimeError] = useState<string | null>(null);
  
  const handleFormSubmit = async (prevState: FormState, formData: FormData): Promise<FormState> => {
    try {
      if (!validateTimes()) {
        return { success: false, message: 'Please fix the validation errors' };
      }


      const formDataObj = Object.fromEntries(formData.entries());
      const data: EventFormData = {
        name: formDataObj.name as string,
        genres: formDataObj.genres as string,
        start_date: formatDateForInput(combineDateAndTime(startDate, startTime)),
        flyer_image_id: imageId,
        platform: formDataObj.platform as string,
        ticket_url: formDataObj.ticket_url as string,
        location: formDataObj.location as string,
      };

      const result = await createEvent(data);
      
      if (result.success) {
        onChange();
        setIsOpen(false);
        return { success: true, message: 'Event created successfully' };
      }

      return { success: false, message: result.error || 'Failed to create event' };
    } catch (error) {
      console.error('Error creating event:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'An error occurred while creating the event',
      };
    }
  };

  const [state, formAction, isPending] = useActionState(handleFormSubmit, { success: false, message: '' });

  const validateTimes = useCallback(() => {
    if (!startTime || !endTime) return true;
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    // If end time is in AM and start time is in PM, it's valid (next day)
    const isEndNextDay = end.getHours() < 12 && start.getHours() >= 12;
    
    // If times are on the same day, end time must be after start time
    if (!isEndNextDay && start >= end) {
      setTimeError('End time must be after start time');
      return false;
    }
    
    setTimeError(null);
    return true;
  }, [startTime, endTime]);

  useEffect(() => {
    validateTimes();
  }, [startTime, endTime, validateTimes]);

  const onImageUploaded = (newImageId: string, imageBlob: Blob) => {
    setImageUrl(URL.createObjectURL(imageBlob));
    setImageId(newImageId);
  };

  const formatDateForInput = (date: Date | null) => {
    if (!date || isNaN(date.getTime())) return '';
    return date.toISOString();
  };

  const combineDateAndTime = (date: Date, time: Date) => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes(), 0, 0);
    return combined;
  };


  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className='mr-2 h-4 w-4' />
          Create Event
        </Button>
      </SheetTrigger>
      <SheetContent className='w-[800px] sm:w-[540px] p-4 flex flex-col bg-neutral-900'>
        <SheetHeader>
          <SheetTitle>Create New Event</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow max-h-[calc(100vh-200px)]">
          <form 
            action={formAction}
            className='space-y-4 mt-6 flex flex-col gap-4'
            id="event-form"
    
          >
                 <VentlyButton 
              type='submit' 
              form='event-form' 

              className='flex-1'
            >
              {isPending ? 'Creating...' : 'Create Event'}
            </VentlyButton>
          <div className='space-y-2'>
            <Label htmlFor='name'>Event Name</Label>
            <Input
              id='name'
              name='name'
              placeholder='Enter event name'
              required
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='genres'>Music Genres</Label>
            <Select name='genres' required>
              <SelectTrigger className='w-full'>
                <SelectValue
                  placeholder='Select music genres'
                  className='w-full'
                />
              </SelectTrigger>
              <SelectContent>
                {Object.values(MusicGenres).map((genre: MusicGenres) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='start_date'>Date & Time</Label>
            <div className='flex flex-row gap-2 w-full'>
              <DatePicker
                date={startDate}
                setDate={(date) => date && setStartDate(date)}
                className='w-full'
              />
              <TimePicker
                date={startTime}
                setDate={(date) => date && setStartTime(date)}
                className='w-full'
                placeholder='Start Time'
              />
              <TimePicker
                date={endTime}
                setDate={(date) => date && setEndTime(date)}
                className='w-full'
                placeholder='End Time'
              />
              {timeError && (
                <p className="text-sm text-red-500 col-span-3">{timeError}</p>
              )}
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='flyer_image_id'>Flyer</Label>
            <img src={imageUrl} alt='Flyer' className='w-full h-auto' />
            <UploadButton className='text-lg w-full' onImageUpload={onImageUploaded} />
            <Input
              type='hidden'
              name='flyer_image_id'
              value={imageId}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='platform'>Platform</Label>
            <Select name='platform' required>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Select platform' className='w-full' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='Eventbrite'>Eventbrite</SelectItem>
                <SelectItem value='Ticketmaster'>Ticketmaster</SelectItem>
                <SelectItem value='StubHub'>StubHub</SelectItem>
                <SelectItem value='Vivid Seats'>Vivid Seats</SelectItem>
                <SelectItem value='SeatGeek'>SeatGeek</SelectItem>
                <SelectItem value='AXS'>AXS</SelectItem>
                <SelectItem value='Other'>Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='ticket_url'>Ticket URL</Label>
            <Input
              id='ticket_url'
              name='ticket_url'
              type='url'
              placeholder='https://...'
              required
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='location'>Location</Label>
            <Input
              id='location'
              name='location'
              placeholder='Enter venue name'
              required
            />
          </div>

         
          </form>
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t">
          <div className='flex gap-2 pt-4 w-full'>
       
            <Button
              type='button'
              variant='outline'
              onClick={() => setIsOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
          {state.message && (
            <div className={`text-sm mt-2 ${state.success ? 'text-green-500' : 'text-red-500'}`}>
              {state.message}
            </div>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
