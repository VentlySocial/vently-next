'use client';

import { EventsMenubar } from './events-menubar';
import { StatsCards } from './stats-cards';
import { EventsGrid } from './events-grid';
import { useState } from 'react';
import { EventDTO } from '@/dal/dto/event.dto';

export default function DashboardContainer({ events }: { events: EventDTO[] }) {
  const [activeTab, setActiveTab] = useState('Upcoming');

  const session = await getSession()
  const stats = await eventService.getOrganizationStats(session.currentOrganization?.organization_id ?? '')

  return (
    <div className='w-full space-y-6'>
      <div className='w-full space-y-6 hidden md:block'>
        <StatsCards />
      </div>

      <div className='w-full max-w-[1232px] space-y-6'>
        <EventsMenubar activeTab={activeTab} onTabChange={setActiveTab} />
        <EventsGrid activeTab={activeTab} events={events} />
      </div>
    </div>
  );
}
