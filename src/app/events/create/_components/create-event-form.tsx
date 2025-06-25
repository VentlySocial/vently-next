'use client';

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

interface CreateEventFormProps {
  apiKey: string;
  apiMapsKey: string;
}

export function CreateEventForm({ apiKey, apiMapsKey }: CreateEventFormProps) {
  const [address, setAddress] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [eventName, setEventName] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventDate, setEventDate] = useState<Date | null>(() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  });
  const [eventStartTime, setEventStartTime] = useState<Date | null>(() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  });
  const [eventEndTime, setEventEndTime] = useState<Date | null>(() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  });
  const [eventTimezone, setEventTimezone] = useState<string>('PST');
  const [isFeatured, setIsFeatured] = useState(false);

  return (
    <div className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
      <div className="flex flex-col gap-4">
        <Input
          placeholder="Event Name"
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          className="h-auto border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-9 lg:text-4xl lg:font-normal mb-10"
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
                lat={coordinates?.lat || 0} 
                long={coordinates?.lng || 0} 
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
                placeholder="Description" 
                rows={3} 
                value={eventDescription} 
                onChange={(e) => setEventDescription(e.target.value)} 
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <Switch id="featured" checked={isFeatured} onCheckedChange={setIsFeatured} />
            <Label htmlFor="featured">Featured Event</Label>
          </div>
        </div>
      </div>
      <VentlyButton>Save & Continue</VentlyButton>
    </div>
  );
}
