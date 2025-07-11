'use client';

import { UploadFlyer } from './upload-flyer';
import { EventFormContent } from './event-form-content';
import { formSchema } from '../../_types/form-data';
import { ServerForm } from '@/components/forms/server-form';
import { submitEvent } from '../../_actions/submit-event';
import { FormData } from '../../_types/form-data';
import { VentlyButton } from '@/components/vently-button';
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
    console.log(response)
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
      <div className='w-full h-full space-y-6'>
        <div className='w-full h-full space-y-6'>
          <div className='flex flex-col lg:flex-row'>
            <div className='order-2 w-full bg-black lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
              <EventFormContent
                apiKey={eventFormProps.apiKey}
                apiMapsKey={eventFormProps.apiMapsKey}
                isSubmitting={false}
                isEdit={eventFormProps.initialData.id ? true : false}
              />
            </div>
            <UploadFlyer />
          </div>
        </div>
      </div>
      <VentlyButton type='submit'>Submit</VentlyButton>
    </ServerForm>
  );
}
