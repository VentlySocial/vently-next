import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/session/web-session';
import { config } from '@/configs/config';
import { eventService } from '@/dal/services/event-service';
import { EventFormContainer } from '../../_components/edit/event-form-container';
import { Metadata } from "next";
import { EventSeriesType, TicketingType } from '@/dal/dto/event.dto';

export const metadata: Metadata = {
  title: "Vently :: Edit Event",
  description: "Edit event details as a host on Vently.",
};

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id?: string }>;
}) {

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
  if (
    eventData.organization_id !== session?.currentHostOrganizationId
  ) {
    redirect('/events');
  }

  return (
    <EventFormContainer
      eventFormProps={{
        apiKey: config.googleMaps.apiKey,
        apiMapsKey: config.googleMaps.mapsApiKey,
        initialData: {
          id: eventId,
          eventName: eventData.name,
          eventDate: eventData.event_times.start_date,
          eventDescription: eventData.description,
          ticket_provider: eventData.ticketing_type === TicketingType.THIRD_PARTY ? 'third_party' : 'vently',
          flyerImageId: eventData.flyer_image_id || "",
          recurrence_type: eventData.event_series_type === EventSeriesType.WEEKLY ? 'weekly' : eventData.event_series_type === EventSeriesType.MONTHLY ? 'monthly' : 'one-time',
          recurrence_weekdays: eventData.event_series_type === EventSeriesType.WEEKLY ? eventData.event_series_selections : [],
          recurrence_month_days: eventData.event_series_type === EventSeriesType.MONTHLY ? eventData.event_series_selections : [],
          location: {
            name: eventData.location?.name || "",
            address: eventData.location?.address || "",
            city: eventData.location?.city || "",
            state: eventData.location?.state || "",
            zip_code: eventData.location?.zip_code || "",
            coordinates: {
              latitude: eventData.location?.coordinates?.latitude,
              longitude: eventData.location?.coordinates?.longitude,
            },
          },
          primaryColor: eventData.primary_color || "#000000",
          thirdPartyTicketUrl: eventData.third_party_ticketing_details?.event_page_url || "",
        },
      }}
    />
  );
}
