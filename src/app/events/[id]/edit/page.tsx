import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
// import { config } from '@/configs/config';
// import { FormState } from '@/types/form-state';
import { eventService } from '@/dal/services/event-service';
// import { EventFormContainer } from '../../_components/edit/event-form-container';
// import { upsertEvent } from '../../_actions/event';

export default async function EditEventPage({ params }: { params: Promise<{ id?: string }> }) {
  const session = await getSession();
  const eventId = (await params).id;

  if (!eventId) {
    // If no event ID is provided, redirect to create page
    redirect('/events/create');
  }

  // Fetch the event data
  const eventData = await eventService.getEventById(eventId).catch((error) => {
    console.error('Error fetching event:', error);
    notFound();
  });
  
  if (!eventData) {
    notFound();
  }
  
  // Check if the user has permission to edit this event
  if (eventData.organization_id !== session?.currentOrganization?.organization_id) {
    redirect('/events');
  }

  // Format the event data for the form
  // const initialData = {
  //   name: eventData.name,
  //   description: eventData.description,
  //   startDate: new Date(eventData.event_times.start_date),
  //   endDate: eventData.event_times.end_date ? new Date(eventData.event_times.end_date) : undefined,
  //   timezone: eventData.event_times.timezone,
  //   address: eventData.location?.address || '',
  //   latitude: eventData.location?.coordinates?.latitude,
  //   longitude: eventData.location?.coordinates?.longitude,
  //   featured: eventData.featured || false,
  // };

  // // Create a wrapper function to pass the event ID to the server action
  // const handleEditEvent = async ( prevState: FormState | null, formData: FormData) => {
  //   'use server';
  //   return upsertEvent(eventId, prevState, formData);
  // };

  return (
    // <EventFormContainer eventFormProps={{
    //   apiKey: config.googleMaps.apiKey,
    //   apiMapsKey: config.googleMaps.mapsApiKey,
    //   onSubmit: handleEditEvent,
    //   initialData: initialData,
    //   submitButtonText: "Update Event"
    // }} />
    <div></div>
  );
}