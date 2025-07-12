import { EventCardMVP } from "@/app/events/_components/event-card-mvp";
import { EventDTO } from "@/dal/dto/event.dto";
import Link from "next/link";

interface EventsGridProps {
  activeTab: string;
  events: EventDTO[];
}

export function EventsGrid({ activeTab, events }: EventsGridProps) {

  if (!events ||events.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400">
        <p>No {activeTab.toLowerCase()} events found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-[1232px]">
      {Array.from({ length: Math.ceil(events.length / 4) }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {events.slice(rowIndex * 4, (rowIndex + 1) * 4).map((event) => (
            <Link href={`/events/${event.id}`} key={event.id}>
              <EventCardMVP evt={event} />
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}