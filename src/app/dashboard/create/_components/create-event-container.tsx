import 'server-only'


import { config } from "@/configs/config";
import { CreateEventForm } from "./create-event-form";
import { UploadFlyer } from "./upload-flyer";

export const CreateEventContainer = () => {
  return (
    <div className='w-full space-y-6'>
      <div className='w-full space-y-6'>
        <div className='flex flex-col lg:flex-row'>
          <div className='order-2 w-full bg-black p-6 lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
            {/* README: the mapsStyleId doesnt exist in the CreateEventForm component, so we need to remove it from the config */}
          {/* <CreateEventForm apiKey={config.googleMaps.apiKey} apiMapsKey={config.googleMaps.mapsApiKey} mapsStyleId={config.googleMaps.mapsStyleId} /> */}
          <CreateEventForm apiKey={config.googleMaps.apiKey} apiMapsKey={config.googleMaps.mapsApiKey} />
          </div>
          <div 
            className='order-1 w-full rounded-b-2xl bg-zinc-900/80 p-6 lg:order-2 lg:w-1/2 lg:rounded-xl lg:p-12'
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