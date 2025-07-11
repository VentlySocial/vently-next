'use client'

import { useState } from "react";
import { UploadFlyer } from "./upload-flyer";
import { EventFormContent } from "./event-form-content";
import { formSchema } from "../../_types/form-data";
import { ServerForm } from "@/components/forms/server-form";
import { ZodSchema } from "zod";
import { submitEvent } from "../../_actions/submit-event";
import { FormData } from "../../_types/form-data";
import { useRouter } from 'next/navigation'


export function EventFormContainer({eventFormProps}: {eventFormProps: {
  apiKey: string;
  apiMapsKey: string;
  initialData: FormData;
}}){
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);


  const onSubmit = async (formData: FormData): Promise<{ success: boolean, data: FormData, errors: Partial<FormData> }> => {
    try {
      setIsSubmitting(true);
      const response = await submitEvent(formData)
      if (response.success) {
        router.push("/events/" + response.data.id)
        return { success: true, data: response.data, errors: {} }
      } else {
        setIsSubmitting(false);
        return { success: false, data: response.data, errors: response.errors }
      }
    } catch (error) {
      console.log(error)
      setIsSubmitting(false);
      return { success: false, data: formData, errors: {} }
    }
  }

  return (

    <ServerForm<FormData>
    formSchema={formSchema as ZodSchema<FormData>}
    defaultValues={eventFormProps.initialData}
    serverAction={(formData) => onSubmit(formData)}
  >

    <div className='w-full h-full space-y-6'>
      <div className='w-full h-full space-y-6'>
        <div className='flex flex-col lg:flex-row'>
          <div className='order-2 w-full bg-black lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
            <EventFormContent 
              apiKey={eventFormProps.apiKey}
              apiMapsKey={eventFormProps.apiMapsKey}
              isSubmitting={isSubmitting}
              isEdit={eventFormProps.initialData.id ? true : false}
            />
          </div>
          <UploadFlyer />
        </div>
      </div>
    </div>
    </ServerForm>
  );
}
