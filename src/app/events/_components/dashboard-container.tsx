'use client';

import { EventsMenubar } from './events-menubar';
import { StatsCards } from './stats-cards';
import { EventsGrid } from './events-grid';
import { useState } from 'react';
import { EventDTO } from '@/dal/dto/event.dto';
import { StatCardProps } from './stats-cards';

export default function DashboardContainer({ upcomingEvents, pastEvents, drafts, stats }: { upcomingEvents: EventDTO[], pastEvents: EventDTO[], drafts: EventDTO[], stats: StatCardProps[] }) {
  const [activeTab, setActiveTab] = useState('Upcoming');

  return (
    <div className='w-full space-y-6'>
      <div className='w-full space-y-6 hidden md:block'>
        <StatsCards stats={stats} />
      </div>

      <div className='w-full max-w-[1232px] space-y-6'>
        <EventsMenubar activeTab={activeTab} onTabChange={setActiveTab} />
        <EventsGrid activeTab={activeTab} events={activeTab === 'Upcoming' ? upcomingEvents : activeTab === 'Past' ? pastEvents : drafts} />
      </div>
    </div>
  );
}
