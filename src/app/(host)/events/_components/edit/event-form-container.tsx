'use client';

import { useEffect, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { UploadFlyer } from './upload-flyer';
import { EventFormContent } from './event-form-content';
import { formSchema } from '../../_types/form-data';
import { ServerForm } from '@/components/forms/server-form';
import { submitEvent } from '../../_actions/submit-event';
import { FormData } from '../../_types/form-data';
import { useRouter } from 'next/navigation';

export function EventFormContainer({
  eventFormProps,
}: {
  eventFormProps: {
    apiKey: string;
    apiMapsKey: string;
    initialData: FormData;
  };
}) {
  const router = useRouter();
  const [locationError, setLocationError] = useState(false);

  // Custom hook to watch location changes in the form
  function useWatchLocation() {
    const form = useFormContext<FormData>();
    useEffect(() => {
      const subscription = form.watch((value, { name }) => {
        if (name === 'location') {
          setLocationError(false);
        }
      });
      return () => subscription.unsubscribe();
    }, [form]);
  }

  function FormWithLocationWatcher({ children }: { children: React.ReactNode }) {
    useWatchLocation();
    return <>{children}</>;
  }

  async function onSubmit(data: FormData) {
    if (
      !data.location ||
      !data.location.coordinates ||
      !data.location.coordinates.latitude ||
      !data.location.coordinates.longitude
    ) {
      setLocationError(true);
      return {
        success: false,
        data,
        errors: {},
      };
    } else setLocationError(false);

    const response = await submitEvent(data);
    if (response.success) router.push('/events/' + response.data.id + (!eventFormProps.initialData.id ? '?justCreated=true' : ''));
    return response;
  }

  return (
    <ServerForm<FormData>
      formSchema={formSchema}
      defaultValues={eventFormProps.initialData}
      serverAction={onSubmit}
    >
      <FormWithLocationWatcher>
        <div className="w-full flex flex-col-reverse md:flex-row mx-auto gap-8 h-auto md:min-h-[90vh] p-4 md:p-12">
          {/* On mobile, UploadFlyer appears above EventFormContent; on desktop, to the right */}
          <div className="w-full md:w-1/2 flex flex-col justify-center my-auto">
            <div className="w-full mx-auto">
              <div className="m-auto w-full space-y-6 gap-8">
                <EventFormContent
                  apiKey={eventFormProps.apiKey}
                  apiMapsKey={eventFormProps.apiMapsKey}
                  locationError={locationError}
                  isSubmitting={false}
                  isEdit={!!eventFormProps.initialData.id}
                />
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/2 flex flex-col justify-center my-auto">
            <div className="w-full mx-auto">
              <UploadFlyer />
            </div>
          </div>
        </div>
      </FormWithLocationWatcher>
    </ServerForm>
  );
}
