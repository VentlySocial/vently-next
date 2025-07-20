'use client';

import { VentlyButton } from '@/components/vently-button';
import { Calendar, Clock, Info, MapPin, TextIcon, Ticket } from 'lucide-react';
import { FormInput } from '@/components/forms/form-input';
import { FormDatePicker } from '@/components/forms/form-date-picker';
import { FormTimePicker } from '@/components/forms/form-time-picker';
import { FormLocationPicker } from '@/components/forms/form-location-picker';
import { FormTextareaWithIcon } from '@/components/forms/form-textarea-with-icon';
import { VentlyMap } from '@/components/map';
import { useFormContext, useWatch } from 'react-hook-form';
import { FormData } from '../../_types/form-data';
import { APIProvider } from '@vis.gl/react-google-maps';
import { TIMEZONES } from '@/lib/tz-date';

// Child component that can access form context
export function EventFormContent({
  apiKey,
  isSubmitting,
  isEdit,
  locationError,
}: {
  apiKey: string;
  apiMapsKey: string;
  isSubmitting: boolean;
  locationError: boolean;
  isEdit: boolean;
}) {
  const form = useFormContext<FormData>();

  const eventDate = useWatch({
    control: form.control,
    name: 'eventDate'
  })

  return (
    <div className='flex flex-col gap-6'>
      {/* Event Name */}
      <FormInput
        name='eventName'
        className='h-10 border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-14 lg:text-4xl lg:font-normal pt-2'
        placeholder='Event Name'
      />
      <div className='space-y-4'>
        {/* Date, Time, and Timezone Pickers */}
        {/* First row on mobile: Date and Timezone */}
        <div className='flex gap-4 min-w-0'>
          <div className='flex-1 min-w-0'>
            <FormDatePicker
              name='eventDate'
              placeholder='Event Date'
              icon={
                <Calendar className='h-5 w-5 flex-shrink-0 text-muted-foreground' />
              }
            />
          </div>
          {/* TODO: Add timezone picker back in when supporting multiple timezones*/}
          {/*<div className="flex-shrink-0 w-[100px]">
            <FormTimezonePicker
              name="timezone"
            />
          </div> */}
          <input type="hidden" {...form.register('timezone')} value={form.watch('timezone') || TIMEZONES.PST} />
        </div>

        {/* Second row on mobile: Start and End Time */}
        <div className='flex gap-4 md:col-span-3 items-center'>
          <div className='flex-shrink-0 flex items-center justify-center w-5 h-5'>
            <Clock className='h-5 w-5 text-muted-foreground' />
          </div>
          <div className='flex-1 flex items-center'>
            <FormTimePicker
              name='startTime'
              actualDate={eventDate}
              placeholder='Start time'
              className='w-full'
            />
          </div>
          <div className='flex-1'>
            <FormTimePicker
              name='endTime'
              actualDate={eventDate}
              placeholder='End time'
              className='w-full'
            />
          </div>
        </div>

        <APIProvider apiKey={apiKey}>
          {/* Location Picker */}
          <FormLocationPicker
            name='location'
            required
            error={locationError ? 'Location is required' : form.formState.errors.location?.message}
            icon={<MapPin className='h-5 w-5 text-muted-foreground' />}
          />

          {/* Map Preview */}
          <VentlyMap
            props={{
              lat: form.watch('location')?.coordinates?.latitude || 360,
              long: form.watch('location')?.coordinates?.longitude || 360,
              visible:
                form.watch('location')?.coordinates?.latitude &&
                form.watch('location')?.coordinates?.longitude
                  ? true
                  : false,
            }}
          />
        </APIProvider>
        {/* Description */}
        <FormTextareaWithIcon
          name='eventDescription'
          rows={3}
          placeholder='Event Description'
          icon={<TextIcon className='h-5 w-5 text-muted-foreground' />}
        />
        <div className='flex gap-4 md:col-span-3 items-center'>
          <div className='flex-shrink-0 flex items-center justify-center w-5 h-5'>
            <Ticket className='h-5 w-5 text-muted-foreground' />
          </div>
          <div className='flex-1 flex items-center'>
            <div className='flex flex-col gap-4 w-full'>

              <FormInput name='thirdPartyTicketUrl' placeholder='Third party ticketing url' />
            </div>
          </div>
        </div>
        <div className='flex gap-4 md:col-span-3 items-center'>
          <div className='flex-shrink-0 flex items-center justify-center w-5 h-5'>
            <Info className='h-5 w-5 text-muted-foreground invisible' />
          </div>
          <div className='flex-1 flex items-center'>
            <div className='flex flex-col gap-4 w-full'>
              <div className='text-sm text-muted-foreground italic'>
                Currently only events using third party ticketing platforms are allowed on Vently.
              </div>
            </div>
          </div>
        </div>
      </div>
      { form.formState.errors.flyerImageId && ( <div className='text-sm text-red-500 mb-1'>Please upload a poster image.</div> ) }
      <VentlyButton
        type='submit'
        disabled={isSubmitting}
        onClick={() => {
          console.log('submit');
          console.log(form.getValues());
          form.handleSubmit((data) => {
            console.log('submit');
            console.log(data);
          });
        }}>
        {isEdit ? 'Update Event' : 'Save Draft'}
      </VentlyButton>

    </div>
  );
}
