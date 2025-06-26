import 'server-only'


import { config } from "@/configs/config";
import { CreateEventForm } from "./create-event-form";
import { UploadFlyer } from "./upload-flyer";
import { getSession } from "@/lib/session";

export const CreateEventContainer = async () => {
  const session = await getSession();
  return (
    <div className='w-full h-full space-y-6'>
      <div className='w-full h-full space-y-6'>
        <div className='flex flex-col lg:flex-row'>
          <div className='order-2 w-full bg-black p-6 lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
            <CreateEventForm apiKey={config.googleMaps.apiKey} apiMapsKey={config.googleMaps.mapsApiKey}/>
          </div>
          <div 
            className='items-center justify-center flex order-1 min-h-[60vh] w-full h-full rounded-b-2xl bg-zinc-900/80 p-6 lg:order-2 lg:w-1/2 lg:rounded-xl lg:p-12'
            style={{
              backgroundImage: 'url(/create-event.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundBlendMode: 'overlay'
            }}
          >
            <UploadFlyer />
          </div>
        </div>
      </div>
    </div>
  )
}