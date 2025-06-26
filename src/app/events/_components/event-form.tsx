'use client';

import { useActionState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { ArrowRightIcon, Calendar, MapIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { TimezonePicker } from '@/components/timezone-picker';
import { Clock, MapPin, TextIcon } from 'lucide-react';
import { VentlyButton } from '@/components/vently-button';
import { TimePicker } from '@/components/time-picker';
import { DatePicker } from '@/components/date-picker';
import { LocationPicker } from '@/components/location-picker';
import { useState } from 'react';
import StaticMap from '@/components/static-map';
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface EventFormProps {
  apiKey: string;
  apiMapsKey: string;
  isEditing?: boolean;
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
  };
  onSubmit: (prevState: any, formData: FormData) => Promise<{
    success: boolean;
    message: string;
    errors?: Record<string, string[]>;
  }>;
  submitButtonText?: string;
}

export function EventForm({ 
  apiKey, 
  apiMapsKey, 
  isEditing = false, 
  initialData = {},
  onSubmit,
  submitButtonText = 'Save & Continue'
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
  const [isFeatured, setIsFeatured] = useState(initialData.featured || false);

  const [state, formAction, isPending] = useActionState(onSubmit, { success: false, message: '' });

  // Combine date and time for form submission
  const startDateTime = eventDate ? new Date(eventDate) : new Date();
  if (eventStartTime) {
    startDateTime.setHours(eventStartTime.getHours(), eventStartTime.getMinutes());
  }

  const endDateTime = eventDate ? new Date(eventDate) : new Date();
  if (eventEndTime) {
    endDateTime.setHours(eventEndTime.getHours(), eventEndTime.getMinutes());
  }

  // Show success message and redirect
  useEffect(() => {
    if (state.success) {
      window.location.href = '/events';
    }
  }, [state.success]);

  return (
    <form action={formAction} className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
      <input type="hidden" name="startDate" value={startDateTime.toISOString()} />
      <input type="hidden" name="endDate" value={endDateTime.toISOString()} />
      <input type="hidden" name="timezone" value={eventTimezone} />
      <input type="hidden" name="latitude" value={coordinates?.lat || ''} />
      <input type="hidden" name="longitude" value={coordinates?.lng || ''} />
      <input type="hidden" name="address" value={address} />
      <input type="hidden" name="featured" value={isFeatured ? 'on' : 'off'} />

      <div className="flex flex-col gap-4">
        <Input
          name="eventName"
          placeholder="Event Name"
          className="h-auto border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-9 lg:text-4xl lg:font-normal mb-10"
          required
          defaultValue={initialData.name}
        />
        
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-shrink flex items-center">
              <Calendar className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <DatePicker date={eventDate} setDate={setEventDate} />
            </div>
            <div className="flex-shrink flex items-center">
              <Clock className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
            </div>
            <div className="flex-1 flex items-center">
              <TimePicker 
                className="start-timepicker" 
                placeholder="Start Time" 
                date={eventStartTime} 
                setDate={setEventStartTime} 
              />
            </div>
            <div className="flex-shrink flex items-center">
              <ArrowRightIcon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <TimePicker 
                className="end-timepicker" 
                placeholder="End Time" 
                date={eventEndTime} 
                setDate={setEventEndTime} 
              />
            </div>
            <div className="flex-shrink">
              <TimezonePicker value={eventTimezone} setValue={setEventTimezone} />
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink">
              <MapPin className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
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

          {coordinates && (
            <div className="flex gap-4">
              <div className="flex-shrink">
                <MapIcon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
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

          <div className="flex gap-4">
            <div className="flex-shrink">
              <TextIcon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <Textarea 
                name="eventDescription"
                placeholder="Description" 
                rows={3} 
                required
                defaultValue={initialData.description}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <Switch 
              id="featured" 
              checked={isFeatured} 
              onCheckedChange={setIsFeatured} 
            />
            <Label htmlFor="featured">Featured Event</Label>
          </div>
        </div>
      </div>
      
      <VentlyButton type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : submitButtonText}
      </VentlyButton>
      
      {state.message && !state.success && (
        <div className="text-red-500">{state.message}</div>
      )}
    </form>
  );
}
