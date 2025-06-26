export const dynamic = 'force-dynamic'

import { eventService } from "@/dal/services/event-service";
import { ConsumerEventsGrid } from "./_components/consumer-events-grid";

export default async function Home() {

  const events = await eventService.getAllUpcomingActiveEvents();
  return (
    <div className="flex flex-col gap-6 items-center md:items-start">
      <h1 className="text-2xl py-6"><span className="font-bold">Discover</span> <span className="text-muted-foreground">the best nightlife events in SF</span></h1>
      <ConsumerEventsGrid events={events} />
    </div>
  );
}
