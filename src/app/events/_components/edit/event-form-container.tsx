'use client'

import { useCallback, useState } from "react";
import { UploadFlyer } from "./upload-flyer";
import { EventForm, EventFormProps } from "./event-form";
import { getVentlyImageUrl } from "@/components/vently-image";
import { ImageSizes, SignedUploadRequest } from "@/lib/images";
export function EventFormContainer({eventFormProps}: {eventFormProps: EventFormProps}){
  const [imageUrl, setImageUrl] = useState<string>(eventFormProps.flyerImageId ? `${getVentlyImageUrl(eventFormProps.flyerImageId, ImageSizes.LARGE)}` : "/create-event.jpg");
  const [flyerImageId, setFlyerImageId] = useState<string | null>(eventFormProps.flyerImageId || null);
  const [imageLink, setImageLink] = useState('')
  const onImageUpload = useCallback((imageId: string, imageBlob: Blob) => {
    setImageUrl(URL.createObjectURL(imageBlob));
    setFlyerImageId(imageId);
    const imageUrl = getVentlyImageUrl(imageId, ImageSizes.MEDIUM)
    setImageLink(imageUrl)
  }, []);

  return (
    <div className='w-full h-full space-y-6'>
      <div className='w-full h-full space-y-6'>
        <div className='flex flex-col lg:flex-row'>
          <div className='order-2 w-full bg-black p-6 lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
            <EventForm 
              apiKey={eventFormProps.apiKey}
              apiMapsKey={eventFormProps.apiMapsKey}
              onSubmit={eventFormProps.onSubmit}
              initialData={eventFormProps.initialData}
              submitButtonText={eventFormProps.submitButtonText}
              flyerImageId={flyerImageId}
              imageLink={imageLink}
            />
          </div>
          <UploadFlyer onImageUpload={onImageUpload} defaultImageUrl={imageUrl} />
        </div>
      </div>
    </div>
  );
}
