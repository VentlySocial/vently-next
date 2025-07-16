'use client';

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

  async function onSubmit(data: FormData) {
    const response = await submitEvent(data);
    console.log(response);
    if (response.success) {
      router.push('/events/' + response.data.id);
    }
    return response;
  }

  return (
    <ServerForm<FormData>
      formSchema={formSchema}
      defaultValues={eventFormProps.initialData}
      serverAction={onSubmit}>
      <div className='w-full flex flex-col lg:flex-row mx-auto gap-8 min-h-screen p-12'>
        <div className='w-full lg:w-1/2 justify-center my-auto order-2 lg:order-1'>
          <div className='w-full mx-auto'>
            {/* Left content */}
            {/* Sign-in form container */}
            <div className='m-auto w-full space-y-6 gap-8'>
              <EventFormContent
                apiKey={eventFormProps.apiKey}
                apiMapsKey={eventFormProps.apiMapsKey}
                isSubmitting={false}
                isEdit={eventFormProps.initialData.id ? true : false}
              />
            </div>
          </div>
        </div>
        <div className='w-full lg:w-1/2 justify-center my-auto order-1 lg:order-2'>
          <div className='w-full mx-auto'>
            <UploadFlyer />
          </div>
        </div>
      </div>
    </ServerForm>
  );
}
