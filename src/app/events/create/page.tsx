export const dynamic = 'force-dynamic';
import 'server-only';

import { EventForm, EventFormContainer } from '../_components';
import { createEvent } from './_server-actions/create-event';
import { config } from '@/configs/config';

export default function CreateEventPage() {
  return (
    <EventFormContainer>
      <EventForm 
        apiKey={config.googleMaps.apiKey}
        apiMapsKey={config.googleMaps.mapsApiKey}
        onSubmit={createEvent}
        submitButtonText="Create Event"
      />
    </EventFormContainer>
  );
}
