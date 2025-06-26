'use client';

import { useState } from 'react';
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

export function DevCreateEvent({ onChange }: { onChange: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [imageUrl, setImageUrl] = useState<string>('/create-event.jpg');
  const [imageId, setImageId] = useState<string>('');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState<Date>(new Date());

  const [startDateTime, setStartDateTime] = useState<Date>(new Date());


  const updateDate = (date: Date) => {
    setStartDate(date)
    
    const combinedDateTime = new Date(startDate);
    combinedDateTime.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);
    setStartDateTime(combinedDateTime);
  }

  const updateTime = (date: Date) => {
    setStartTime(date)
    
    const combinedDateTime = new Date(startDate);
    combinedDateTime.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);
    setStartDateTime(combinedDateTime);
  }

  const onImageUploaded = (imageId: string, imageBlob: Blob) => {
    setImageUrl(URL.createObjectURL(imageBlob));
    setImageId(imageId);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    const result = await createEvent({
      name: formData.get('name') as string,
      genres: formData.get('genres') as string,
      start_date: formData.get('start_date') as string,
      flyer_image_id: formData.get('flyer_image_id') as string,
      platform: formData.get('platform') as string,
      ticket_url: formData.get('ticket_url') as string,
      location: formData.get('location') as string,
    });

    if (result.success) {
      setIsOpen(false);
      onChange()
    } else {
      console.error('Failed to create event:', result.error);
    }

    setIsLoading(false);
  }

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
        <ScrollArea  className="flex-grow max-h-[calc(100vh-200px)]">
        <form
          onSubmit={handleSubmit}
          className='space-y-4 mt-6 flex flex-col gap-4'>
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
          <Label htmlFor='start_date'>Date</Label>
            <div className='flex flex-row gap-2 w-full'>

              <DatePicker
                date={startDate}
                setDate={(e) => updateDate(e ?? new Date())}
                className='w-full'
              />
              <TimePicker
                date={startTime}
                setDate={(e) => updateTime(e ?? new Date())}
                className='w-full'
                placeholder='Start Time'
              />
              <Input
                type='hidden'
                name='start_date'
                value={startDateTime.toISOString()}
              />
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
        <div className='flex gap-2 pt-4'>
            <VentlyButton type='submit' disabled={isLoading} className='flex-1'>
              {isLoading ? 'Creating...' : 'Create Event'}
            </VentlyButton>
            <Button
              type='button'
              variant='outline'
              onClick={() => setIsOpen(false)}
              disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
