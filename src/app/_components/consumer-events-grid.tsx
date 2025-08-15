'use client'

import { EventResponseDTO, MusicGenres } from "@/dal/dto/event.dto";
import { useSearchParams } from "next/navigation";
import { ConsumerEventTime } from "./consumer-event-time";
import { useEffect, useState } from "react";

interface EventsGridProps {
  events: EventResponseDTO[];
}

export function ConsumerEventsGrid({ events }: EventsGridProps) {

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const searchParams = useSearchParams()

  const genre = searchParams.get('genre') || 'all'

  const date = searchParams.get('date') || 'all'

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  const endOfWeek = new Date(today)
  endOfWeek.setDate(endOfWeek.getDate() + 7)
  
  const nextWeekStart = new Date(endOfWeek)
  nextWeekStart.setDate(nextWeekStart.getDate() + 1)
  
  const nextWeekEnd = new Date(nextWeekStart)
  nextWeekEnd.setDate(nextWeekEnd.getDate() + 7)
  
  const thisWeek = new Date(today)
  thisWeek.setDate(thisWeek.getDate() + 7)
  
  const thisMonth = new Date(today)
  thisMonth.setMonth(thisMonth.getMonth() + 1)

  const filteredEvents = events.filter((event) => {
    if (genre && genre !== 'all') {
      return event.music_genres?.includes(genre as MusicGenres)
    }
    return true
  })

  const todaysEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.event_times.start_date)
    eventDate.setHours(0, 0, 0, 0)
    return eventDate.getTime() === today.getTime()
  })

  const tomorrowsEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.event_times.start_date)
    eventDate.setHours(0, 0, 0, 0)
    return eventDate.getTime() === tomorrow.getTime()
  })

  const restOfWeekEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.event_times.start_date)
    eventDate.setHours(0, 0, 0, 0)
    return eventDate > tomorrow && eventDate <= endOfWeek
  })

  const nextWeekEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.event_times.start_date)
    eventDate.setHours(0, 0, 0, 0)
    return eventDate >= nextWeekStart && eventDate <= nextWeekEnd
  })

  const beyondNextWeeksEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.event_times.start_date)
    eventDate.setHours(0, 0, 0, 0)
    return eventDate > nextWeekEnd
  })


  if (filteredEvents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400">
        <p>No events found.</p>
      </div>
    );
  }

  const showToday = date === 'today' || date === 'all'
  const showTomorrow = date === 'tomorrow' || date === 'all'
  const showThisWeek = date === 'this-week' || date === 'all'
  const showNextWeek = date === 'next-week' || date === 'all'
  const showBeyondNextWeek = date === 'beyond-next-week' || date === 'all'

  if (!isMounted) {
    return null
  }

  return (
    <div className="space-y-6 w-full max-w-[1232px] gap-6 w-full">
      {showToday && todaysEvents.length > 0 && <ConsumerEventTime events={todaysEvents} title="Today" />}
      {showTomorrow && tomorrowsEvents.length > 0 && <ConsumerEventTime events={tomorrowsEvents} title="Tomorrow" />}
      {showThisWeek && restOfWeekEvents.length > 0 && <ConsumerEventTime events={restOfWeekEvents} title="This Week" />}
      {showNextWeek && nextWeekEvents.length > 0 && <ConsumerEventTime events={nextWeekEvents} title="Next Week" />}
      {showBeyondNextWeek && beyondNextWeeksEvents.length > 0 && <ConsumerEventTime events={beyondNextWeeksEvents} title="Beyond Next Week" />}
    </div>
  );
}