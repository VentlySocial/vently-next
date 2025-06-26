import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { EventForm, EventFormContainer } from '../_components';
import { manageEvent } from './_server-actions/manage-event';
import { config } from '@/configs/config';
import { FormState } from '@/types/form-state';
import { eventService } from '@/dal/services/event-service';

interface ManageEventPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function ManageEventPage({ searchParams }: ManageEventPageProps) {
  const session = await getSession();
  const eventId = (await searchParams).id;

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
  const initialData = {
    name: eventData.name,
    description: eventData.description,
    startDate: new Date(eventData.event_times.start_date),
    endDate: eventData.event_times.end_date ? new Date(eventData.event_times.end_date) : undefined,
    timezone: eventData.event_times.timezone,
    address: eventData.location?.address || '',
    latitude: eventData.location?.coordinates?.latitude,
    longitude: eventData.location?.coordinates?.longitude,
    featured: eventData.featured || false,
  };

  // Create a wrapper function to pass the event ID to the server action
  const handleManageEvent = async ( prevState: FormState | null, formData: FormData) => {
    'use server';
    return manageEvent(eventId, prevState, formData);
  };

  return (
    <EventFormContainer>
      <EventForm 
        apiKey={config.googleMaps.apiKey}
        apiMapsKey={config.googleMaps.mapsApiKey}
        onSubmit={handleManageEvent}
        initialData={initialData}
        submitButtonText="Update Event"
      />
    </EventFormContainer>
  );
}