// 'use client'

// import { useCallback, useState } from "react";
// import { UploadFlyer } from "./upload-flyer";
// import { EventFormProps } from "./event-form";
// import EventForm from "./event-form";
// import { getVentlyImageUrl } from '@/components/vently-image';
// import { ImageSizes } from '@/lib/images';

// export function EventFormContainer({eventFormProps}: {eventFormProps: EventFormProps}){
//   const initialFlyerImageId = eventFormProps.flyerImageId || eventFormProps.initialData?.flyerImageId || null;
//   const initialImageUrl = initialFlyerImageId
//     ? getVentlyImageUrl(initialFlyerImageId, ImageSizes.LARGE)
//     : "/create-event.jpg";
//   const [imageUrl, setImageUrl] = useState<string>(initialImageUrl);
//   const [flyerImageId, setFlyerImageId] = useState<string | null>(initialFlyerImageId);

//   const onImageUpload = useCallback((imageId: string, imageBlob: Blob) => {
//     setImageUrl(URL.createObjectURL(imageBlob));
//     setFlyerImageId(imageId);
//   }, []);

//   return (
//     <div className='w-full h-full space-y-6'>
//       <div className='w-full h-full space-y-6'>
//         <div className='flex flex-col lg:flex-row'>
//           <div className='order-2 w-full bg-black lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
//             <EventForm 
//               apiKey={eventFormProps.apiKey}
//               apiMapsKey={eventFormProps.apiMapsKey}
//               onSubmit={eventFormProps.onSubmit}
//               initialData={eventFormProps.initialData}
//               submitButtonText={eventFormProps.submitButtonText}
//               flyerImageId={flyerImageId}
//             />
//           </div>
//           <UploadFlyer onImageUpload={onImageUpload} defaultImageUrl={imageUrl} />
//         </div>
//       </div>
//     </div>
//   );
// }
