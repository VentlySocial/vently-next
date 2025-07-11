export const dynamic = 'force-dynamic';
import 'server-only';

import { EventFormContainer } from '../_components/edit/event-form-container';
import { config } from '@/configs/config';

export default function CreateEventPage() {
  return (
    <EventFormContainer eventFormProps={{
      apiKey: config.googleMaps.apiKey,
      apiMapsKey: config.googleMaps.mapsApiKey,
      initialData: {
        eventName: "",
        eventDate: new Date(),
        startTime: new Date(),
        eventDescription: "",
        flyerImageId: "",
        location: undefined
      }
    }} />
  );
}
