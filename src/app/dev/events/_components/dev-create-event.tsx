'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ArrowRight, Plus } from 'lucide-react';
import { createEvent, parseTicketingUrl } from '../_actions/dev-events-actions';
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
import { getImage } from '../_actions/dev-events-actions';
import { getImageUrl } from '@/lib/images'
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { FastAverageColor } from 'fast-average-color';

export function DevCreateEvent({ onChange }: { onChange: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('/create-event.jpg');
  const [primaryColor, setPrimaryColor] = useState<string>('#000000');
  const [imageId, setImageId] = useState<string>('');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState<Date>(new Date());

  const [startDateTime, setStartDateTime] = useState<Date>(new Date());
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);

  const [ticketUrl, setTicketUrl] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [genres, setGenres] = useState<string>('');

  const imageRef = useRef<HTMLImageElement>(null);

  const updateDate = (date: Date) => {
    setStartDate(date)

    const combinedDateTime = new Date(date);
    combinedDateTime.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);

    setStartDateTime(combinedDateTime);
  }

  const updateTime = (date: Date) => {
    setStartTime(date);
    
    const combinedDateTime = new Date(startDate);
    combinedDateTime.setHours(date.getHours(), date.getMinutes(), 0, 0);
    
    setStartDateTime(combinedDateTime);
}

  const onImageUploaded = (imageId: string, imageBlob: Blob) => {
    setImageUrl(URL.createObjectURL(imageBlob));
    setImageId(imageId);
  }

    function clear() {
        setName('');
        setImageUrl('/create-event.jpg');
        setImageId('');
        setStartDate(new Date());
        setStartTime(new Date());
        setStartDateTime(new Date());
        setTicketUrl('');
        setLocation('');
        setGenres('');
    }

  async function getDominantColor() {
    const fac = new FastAverageColor();
    const color = await fac.getColorAsync(imageRef.current);
    return color.hex;
  }

  async function handleSubmit() {
    setIsLoading(true);

    if (imageId) {
      setPrimaryColor(await getDominantColor());
    }

    const result = await createEvent({
      name: name,
      genres: genres,
      start_date: startDateTime.toISOString(),
      flyer_image_id: imageId,
      ticket_url: ticketUrl,
      location: location,
      primary_color: primaryColor,
    });

    if (result.success) {
      setIsOpen(false);
      clear();
      onChange()
    } else {
      console.error('Failed to create event:', result.error);
    }

    setIsLoading(false);
  }

  async function populateEvent() {
    setIsLoading(true);
    const eventDetails = await parseTicketingUrl(ticketUrl);
    if (eventDetails) {
      setName(eventDetails.name);
      setGenres(eventDetails.genres);
      setStartDate(new Date(eventDetails.start_date));
      setStartTime(
        (() => {
          const [hours, minutes] = eventDetails.start_time.split(':').map(Number)
          const date = new Date()
          date.setHours(hours, minutes, 0, 0)
          return date
        })()
      )
      setLocation(`${eventDetails.venue_name}`);
      setImageId(eventDetails.image_url);
      setImageUrl(getImageUrl(eventDetails.image_url));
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
      <SheetContent className='p-4 flex flex-col bg-neutral-900 h-full'>

        <ScrollArea className="flex-1 h-full">
          <SheetHeader>
            <SheetTitle>Create New Event</SheetTitle>
          </SheetHeader>
          
        <div className="flex items-end items-center gap-2 mt-4">
          <div className="flex-1 space-y-2">
            <Label htmlFor="ticket_url">Ticket URL</Label>
            <Input
              id="ticket_url"
              name="ticket_url"
              type="url"
              placeholder="https://..."
              required
              value={ticketUrl}
              onChange={e => setTicketUrl(e.target.value)}
            />
          </div>
          <Button
            type="button"
            onClick={() => populateEvent()}
            disabled={isLoading}
            className="mb-1"
          >
            <ArrowRight className='h-4 w-4' />
          </Button>
        </div>

          <div className='space-y-4 mt-6 flex flex-col gap-4'>
          <div className='space-y-2'>
            <Label htmlFor='name'>Event Name</Label>
            <Input
              id='name'
              name='name'
              placeholder='Enter event name'
              required
              disabled={isLoading}
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='genres'>Music Genres</Label>
            <Select disabled={isLoading} name='genres' required value={genres} onValueChange={(e) => setGenres(e)}>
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
            
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='location'>Location</Label>
            <Input
              disabled={isLoading}
              id='location'
              name='location'
              placeholder='Enter venue name'
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>


          <div className='space-y-2'>
            <Label htmlFor='flyer_image_id'>Flyer</Label>
            {isGeneratingImage ? (
              <Skeleton className='w-full h-auto w-[300px] h-[400px]' />
            ) : (
              <Image ref={imageRef} src={imageUrl} alt='Flyer' crossOrigin="anonymous" className='w-full h-auto' width={300} height={400} />
            )}
           <div className='flex flex-row gap-2'>
            <UploadButton disabled={isLoading} className='text-lg w-full' onImageUpload={onImageUploaded} />
            <Button  
              type='button'
              disabled={isGeneratingImage || isLoading}
              onClick={async (e) => {
                setIsGeneratingImage(true);
                e.preventDefault();
                const prompt = `Create a ${genres} nightlife flyer for an event in San Francisco named ${name} on ${startDateTime.toLocaleDateString()} at ${location}.`;
                
                const imageId = await getImage(prompt);
                if (imageId) {
                  setImageId(imageId);
                  setImageUrl(getImageUrl(imageId));
                }
                setIsGeneratingImage(false);
              }}
            >
              Generate Image
            </Button>
            </div>
          </div>

         

         
         
        </div>


        <div className='flex gap-2 pt-4'>
            <VentlyButton type='button' disabled={isLoading || isGeneratingImage} className='flex-1' onClick={() => handleSubmit()}>
              Create Event
            </VentlyButton>
          </div>
       </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
