'use client';
import { DevEventsTable } from './dev-events-table';
import { DevCreateEvent } from './dev-create-event';
import { useEffect, useState } from 'react';
import { getEvents, deleteEvent } from '../_actions/dev-events-actions';
import { EventDTO } from '@/dal/dto/event.dto';
import { addEmojis } from '../_actions/dev-events-actions';

export default function DevCreateEventContainer() {
  const [events, setEvents] = useState<EventDTO[]>([]);

  const fetchEvents = async () => {
    const fetchedEvents = await getEvents();
    setEvents(fetchedEvents);
  };

  const deleteAnEvent = async (eventId: string) => {
    await deleteEvent(eventId);
    fetchEvents();
  };

  const performAddEmojis = async () => {
    await addEmojis();
    fetchEvents();
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div className='container mx-auto py-8'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-3xl font-bold'>Events</h1>
        <DevCreateEvent
          onChange={() => {
            fetchEvents();
          }}
        />
      </div>

      {events.length === 0 ? (
        <div className='text-center py-12'>
          <p className='text-gray-500 text-lg'>
            No events found. Create your first event to get started.
          </p>
        </div>
      ) : (
        <DevEventsTable events={events} deleteAnEvent={deleteAnEvent} />
      )}

      <div className='flex justify-between items-center mb-6'>
        <h2 className='text-2xl font-bold'>Emojis</h2>
        <div className='flex gap-2'>
          <p className='text-gray-500 text-lg'>Add Emojis (do not click)</p>
          <button
            type='submit'
            onClick={performAddEmojis}
            className='inline-flex items-center px-4 py-2 rounded bg-primary text-white hover:bg-primary/90 text-sm font-medium transition'>
            Add Emojis (do not click)
          </button>
        </div>
      </div>
    </div>
  );
}
