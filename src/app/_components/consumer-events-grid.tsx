'use client'

import { ConsumerEventCard } from "./consumer-event-card";
import { EventDTO, MusicGenres } from "@/dal/dto/event.dto";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface EventsGridProps {
  events: EventDTO[];
}

export function ConsumerEventsGrid({ events }: EventsGridProps) {

  const searchParams = useSearchParams()
  const genre = searchParams.get('genre')
  const date = searchParams.get('date')

  const today = new Date()
  const thisWeek = new Date()
  thisWeek.setDate(thisWeek.getDate() + 7)
  const thisMonth = new Date()
  thisMonth.setMonth(thisMonth.getMonth() + 1)

  const filteredEvents = events.filter((event) => {
    if (genre && genre !== 'all') {
      return event.music_genres?.includes(genre as MusicGenres)
    }
    if (date && date !== 'all') {
      const eventDate = new Date(event.event_times.start_date)
      if (date === 'today') {
        return eventDate >= today && eventDate <= today
      } else if (date === 'this-week') {
        return eventDate >= today && eventDate <= thisWeek
      } else if (date === 'this-month') {
        return eventDate >= today && eventDate <= thisMonth
      }
      return true
    }
    return true
  })

  if (filteredEvents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400">
        <p>No events found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-[1232px]">
      {Array.from({ length: Math.ceil(filteredEvents.length / 4) }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredEvents.slice(rowIndex * 4, (rowIndex + 1) * 4).map((event) => (
            <Link href={event.third_party_ticketing_details?.event_page_url || `/e/${event.id}`} key={event.id}>
              <ConsumerEventCard evt={event} />
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}