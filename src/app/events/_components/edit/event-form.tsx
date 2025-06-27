'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { FormAction } from '@/types/form-state';
import { VentlyButton } from '@/components/vently-button';

import { zodResolver } from "@hookform/resolvers/zod"
import { Form, useForm } from "react-hook-form"
import { z } from 'zod';
import { FormField,
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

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
  };
  onSubmit: FormAction;
  submitButtonText?: string;
  flyerImageId?: string | null;
}

const eventFormSchema = z.object({
  eventName: z.string().min(1, {
    message: "Event name is required",
  }).max(50, {
    message: "Event name must be less than 50 characters",
  }),
});


export function EventForm({ 
  apiKey, 
  apiMapsKey, 
  initialData = {},
  onSubmit,
  submitButtonText = 'Save & Continue',
  flyerImageId
}: EventFormProps) {

  const form = useForm<z.infer<typeof eventFormSchema>>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      eventName: initialData.name || "",
    },
  })

  const [state, formAction, isPending] = useActionState(onSubmit, { success: false, message: '' });

<<<<<<< Updated upstream
  // Validate times whenever they change
  const validateTimes = useCallback(() => {
    if (!eventStartTime || !eventEndTime) return true;
    
    const start = new Date(eventStartTime);
    const end = new Date(eventEndTime);
    
    if (start >= end) {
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
  const startDateTime = eventDate ? new Date(eventDate) : new Date();
  if (eventStartTime) {
    startDateTime.setHours(eventStartTime.getHours(), eventStartTime.getMinutes());
  }

  const endDateTime = eventDate ? new Date(eventDate) : new Date();
  if (eventEndTime) {
    endDateTime.setHours(eventEndTime.getHours(), eventEndTime.getMinutes());
    
    // If end time is before or equal to start time, assume it's the next day
    if (endDateTime <= startDateTime) {
      endDateTime.setDate(endDateTime.getDate() + 1);
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateTimes()) {
      return;
    }
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    // Update the hidden input values
    formData.set('startDate', startDateTime.toISOString());
    formData.set('endDate', endDateTime.toISOString());
    
    // Submit the form
    formAction(formData);
  };


  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
      <input type="hidden" name="startDate" value={startDateTime.toISOString()} />
      <input type="hidden" name="endDate" value={endDateTime.toISOString()} />
      <input type="hidden" name="timezone" value={eventTimezone} />
      <input type="hidden" name="latitude" value={coordinates?.lat || ''} />
      <input type="hidden" name="longitude" value={coordinates?.lng || ''} />
      <input type="hidden" name="address" value={address} />
      <input type="hidden" name="featured" value={isFeatured ? 'on' : 'off'} />
      <input type="hidden" name="imageId" value={flyerImageId || ''} />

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

=======
  function onSubmitForm(values: z.infer<typeof eventFormSchema>) {
    try {
      const formData = new FormData();
      formData.set('eventName', values.eventName);
      formData.set('latitude', initialData.latitude?.toString() || '');
      formData.set('longitude', initialData.longitude?.toString() || '');
      formData.set('featured', initialData.featured ? 'on' : 'off');
      formData.set('imageId', initialData.flyerImageId || '');
      
      formAction(formData);
    } catch (error) {
      console.error(error);
    }
  }

  try {
    return (
      <Form {...form} key="event-form">
        <form onSubmit={form.handleSubmit(onSubmitForm)} className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
          <FormField
            control={form.control}
            name="eventName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Event Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Event Name" type="text" {...field} />
                  </FormControl>
                  <FormDescription>Input your event name</FormDescription>
                  <FormMessage />
              </FormItem>
            )}
          />
          <VentlyButton type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : submitButtonText}
          </VentlyButton>
        </form>
      </Form>
    );
  } catch (error) {
    console.error('Form context error:', error);
    return (
      <div className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
        <div className="text-center">
          <p>Form is loading...</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            Retry
          </button>
>>>>>>> Stashed changes
        </div>
      </div>
    );
  }
}
