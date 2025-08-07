import { Metadata } from "next";
import 'server-only';

import { EventFormContainer } from '../_components/edit/event-form-container';
import { config } from '@/configs/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Vently :: Create Event",
  description: "Create a new event as a host on Vently.",
};

export default function CreateEventPage() {

  // Calculate next Friday 8pm in PST (UTC-8, no DST handling)
  const now = new Date();
  const dayOfWeek = now.getDay();
  const daysUntilNextFriday = (5 - dayOfWeek + 7) % 7 || 7;
  const nextFriday = new Date(now);
  nextFriday.setDate(now.getDate() + daysUntilNextFriday);
  // Set to 8pm PST (UTC-8)
  nextFriday.setUTCHours(20 + 8, 0, 0, 0); // 8pm PST = 4am UTC next day

  return (
    <EventFormContainer eventFormProps={{
      apiKey: config.googleMaps.apiKey,
      apiMapsKey: config.googleMaps.mapsApiKey,
      initialData: {
        eventName: "",
        eventDescription: "",
        flyerImageId: "",
        ticket_provider: "vently",
        primaryColor: "#000000",
        recurrence_type: "one-time",
        recurrence_weekdays: [],
        recurrence_month_days: [],
        location: {
          name: "",
          address: "",
          city: "",
          state: "",
          zip_code: "",
          coordinates: {
            latitude: 0,
            longitude: 0,
          },
        },
        thirdPartyTicketUrl: "",
      }
    }} />
  );
}
