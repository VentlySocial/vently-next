import { Metadata } from "next";
import 'server-only';

import { EventFormContainer } from '../_components/edit/event-form-container';
import { config } from '@/configs/config';
import { TIMEZONES } from "@/lib/tz-date";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Vently :: Create Event",
  description: "Create a new event as a host on Vently.",
};

export default function CreateEventPage() {
  return (
    <EventFormContainer eventFormProps={{
      apiKey: config.googleMaps.apiKey,
      apiMapsKey: config.googleMaps.mapsApiKey,
      initialData: {
        eventName: "",
        eventDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        startTime: new Date(new Date().setHours(20, 0, 0, 0)),
        eventDescription: "",
        flyerImageId: "",
        primaryColor: "#000000",
        timezone: TIMEZONES.PST,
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
