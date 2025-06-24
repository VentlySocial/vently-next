import { eventService } from "@/dal/services/event-service";
import { ConsumerEventsGrid } from "./_components/consumer-events-grid";

export default async function Home() {


  const events = await eventService.getAllUpcomingActiveEvents();
  return (
  <ConsumerEventsGrid events={events} />
  );
}
