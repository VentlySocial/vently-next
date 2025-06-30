'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { ArrowRightIcon, Calendar, MapIcon } from 'lucide-react';
import { FormAction } from '@/types/form-state';
import { Textarea } from '@/components/ui/textarea';
import { TimezonePicker } from '@/components/timezone-picker';
import { Clock, MapPin, TextIcon } from 'lucide-react';
import { VentlyButton } from '@/components/vently-button';
import { TimePicker } from '@/components/time-picker';
import { DatePicker } from '@/components/date-picker';
import { LocationPicker } from '@/components/location-picker';
import { useState, useCallback, useEffect } from 'react';
import StaticMap from '@/components/static-map';
import { extractColorFromImage } from '../../_actions/colors';
export interface EventFormProps {
  apiKey: string;
  apiMapsKey: string;
  initialData?: {
    name?: string;
    description?: string;
    startDate?: Date;
    endDate?: Date;
    timezone?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    featured?: boolean;
    flyerImageId?: string | null;
    imageLink?: string;
  };
  onSubmit: FormAction;
  submitButtonText?: string;  
  flyerImageId?: string | null;
  imageLink?: string;
}

export function EventForm({ 
  apiKey, 
  apiMapsKey, 
  initialData = {},
  onSubmit,
  submitButtonText = 'Save & Continue',
  flyerImageId,
  imageLink
}: EventFormProps) {
  const [address, setAddress] = useState(initialData.address || '');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(
    initialData.latitude && initialData.longitude 
      ? { lat: initialData.latitude, lng: initialData.longitude } 
      : null
  );
  
  const [eventDate, setEventDate] = useState<Date | null>(initialData.startDate || (() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  }));
  
  const [eventStartTime, setEventStartTime] = useState<Date | null>(initialData.startDate || (() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  }));
  
  const [eventEndTime, setEventEndTime] = useState<Date | null>(initialData.endDate || (() => {
    const now = new Date();
    now.setHours(14, 0, 0, 0);
    return now;
  }));
  
  const [eventTimezone, setEventTimezone] = useState<string>(initialData.timezone || 'PST');
  const [isFeatured] = useState(initialData.featured || false);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [primaryColor, setPrimaryColor] = useState('')
  const [state, formAction, isPending] = useActionState(onSubmit, { success: false, message: '' });


useEffect(() => {
  const getImageColor = async () => {
    if(imageLink) {
      const color = await extractColorFromImage(imageLink)
      setPrimaryColor(color)
    }

  }
  if (imageLink && imageLink !== '' && primaryColor === '') {
    getImageColor()
  }
}, [imageLink, primaryColor])
    
  // Validate times whenever they change
  const validateTimes = useCallback(() => {
    if (!eventStartTime || !eventEndTime) return true;
    
    const start = new Date(eventStartTime);
    const end = new Date(eventEndTime);
    console.log(start)
    console.log(end)
    // If end time is in AM and start time is in PM, it's valid (next day)
    const isEndNextDay = end.getHours() < 12 && start.getHours() >= 12;
    
    // If times are on the same day, end time must be after start time
    if (!isEndNextDay && start >= end) {
      setTimeError('End time must be after start time');
      return false;
    }
    
    setTimeError(null);
    return true;
  }, [eventStartTime, eventEndTime]);

  // Handle time changes with validation
  const handleStartTimeChange = (date: Date | null) => {
    setEventStartTime(date);
  };

  const handleEndTimeChange = (date: Date | null) => {
    setEventEndTime(date);
  };

  // Validate on time changes
  useEffect(() => {
    validateTimes();
  }, [eventStartTime, eventEndTime, validateTimes]);

  // Combine date and time for form submission with validation
  const now = new Date();
  const startDateTime = eventDate ? new Date(eventDate) : new Date(now);
  
  if (eventStartTime) {
    startDateTime.setHours(
      eventStartTime.getHours(),
      eventStartTime.getMinutes(),
      0,
      0
    );
  }

  const endDateTime = eventDate ? new Date(eventDate) : new Date(now);
  
  if (eventEndTime) {
    endDateTime.setHours(
      eventEndTime.getHours(),
      eventEndTime.getMinutes(),
      0,
      0
    );
    
    // If end time is in AM and start time is in PM, assume it's the next day
    const isEndNextDay = eventEndTime.getHours() < 12 && 
                        eventStartTime && 
                        eventStartTime.getHours() >= 12;
    
    if (isEndNextDay || endDateTime <= startDateTime) {
      endDateTime.setDate(endDateTime.getDate() + 1);
    }
  }



  // Ensure dates are valid before rendering
  const formatDateForInput = (date: Date | null) => {
    if (!date || isNaN(date.getTime())) return '';
    return date.toISOString();
  };

  return (
    <form action={formAction} className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
      <input type="hidden" name="startDate" value={formatDateForInput(startDateTime)} />
      <input type="hidden" name="endDate" value={formatDateForInput(endDateTime)} />
      <input type="hidden" name="timezone" value={eventTimezone} />
      <input type="hidden" name="latitude" value={coordinates?.lat || ''} />
      <input type="hidden" name="longitude" value={coordinates?.lng || ''} />
      <input type="hidden" name="address" value={address} />
      <input type="hidden" name="featured" value={isFeatured ? 'on' : 'off'} />
      <input type="hidden" name="imageId" value={flyerImageId || ''} />
      <input type="hidden" name="primaryColor" value={  primaryColor || ''} />

      <div className="flex flex-col gap-4">
        <Input
          name="eventName"
          placeholder="Event Name"
          className="h-auto border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-9 lg:text-4xl lg:font-normal mb-10"
          required
          defaultValue={initialData.name}
        />
        
        <div className="space-y-6">
          {/* Date Picker */}
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <DatePicker date={eventDate} setDate={setEventDate} className="w-full" />
            </div>
          </div>

          {/* Time Pickers */}
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 flex items-center justify-center w-5 h-10">
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="flex-1 min-w-0">
              <TimePicker 
                className="w-full" 
                placeholder="Start" 
                date={eventStartTime} 
                setDate={handleStartTimeChange} 
              />
            </div>
            
            <div className="flex-shrink-0 flex items-center justify-center h-10 w-6">
              <ArrowRightIcon className="h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="flex-1 min-w-0">
              <TimePicker 
                className="w-full"
                placeholder="End" 
                date={eventEndTime} 
                setDate={handleEndTimeChange} 
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <TimezonePicker 
                value={eventTimezone} 
                setValue={setEventTimezone}
                className="w-full"
              />
            </div>
          </div>

          {/* Location Picker */}
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <LocationPicker 
                apiKey={apiKey} 
                address={address} 
                setAddress={setAddress} 
                setCoordinates={setCoordinates} 
              />
            </div>
          </div>

          {/* Map Preview */}
          {coordinates && (
            <div className="flex gap-4">
              <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
                <MapIcon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <StaticMap 
                  lat={coordinates.lat} 
                  long={coordinates.lng} 
                  mapsApiKey={apiMapsKey} 
                />
              </div>
            </div>
          )}

          {/* Description */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
              <TextIcon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <Textarea 
                name="eventDescription"
                placeholder="Description" 
                rows={3} 
                required
                className="min-h-[100px] h-10"
                defaultValue={initialData.description}
              />
            </div>
          </div>

        </div>
      </div>

      {state.message && !state.success && (
        <div className="text-red-500">{state.message}</div>
      )}
            {timeError && (
                  <p className="text-sm text-red-500 mt-1">{timeError}</p>
                )}
      
      <VentlyButton type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : submitButtonText}
      </VentlyButton>
      
      {state.message && !state.success && (
        <div className="text-red-500">{state.message}</div>
      )}
    </form>
  );
}
