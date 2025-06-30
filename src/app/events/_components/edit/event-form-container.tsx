'use client'

import { useCallback, useState } from "react";
import { UploadFlyer } from "./upload-flyer";
import { EventForm, EventFormProps } from "./event-form";
import { getVentlyImageUrl } from "@/components/vently-image";
import { ImageSizes,  } from "@/lib/images";
import { extractColorFromImage } from "../../_actions/colors";
export function EventFormContainer({eventFormProps}: {eventFormProps: EventFormProps}){
  const [imageUrl, setImageUrl] = useState<string>(eventFormProps.flyerImageId ? `${getVentlyImageUrl(eventFormProps.flyerImageId, ImageSizes.LARGE)}` : "/create-event.jpg");
  const [flyerImageId, setFlyerImageId] = useState<string | null>(eventFormProps.flyerImageId || null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null)
  const [primaryColor, setPrimaryColor] = useState('')
  const onImageUpload = useCallback(async (imageId: string, imageBlob: Blob) => {
    setImageUrl(URL.createObjectURL(imageBlob));
    setFlyerImageId(imageId);
    console.log(imageBlob)
    setImageBlob(imageBlob);
    const primaryColor = await extractColorFromImage(imageBlob)
    setPrimaryColor(primaryColor)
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
              primaryColor={primaryColor}
            />
          </div>
          <UploadFlyer onImageUpload={onImageUpload} defaultImageUrl={imageUrl} />
        </div>
      </div>
    </div>
  );
}
