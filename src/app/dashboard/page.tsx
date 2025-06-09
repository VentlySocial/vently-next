'use client';

import { EventsMenubar } from './_components/events-menubar';
import { StatsCards } from './_components/stats-cards';
import { EventsGrid } from './_components/events-grid';
import { useState } from 'react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('Upcoming');

  return (
    <div className='w-full space-y-6'>
      <div className='w-full space-y-6 hidden md:block'>
        <StatsCards />
      </div>

      <div className='w-full max-w-[1232px] space-y-6'>
        <EventsMenubar activeTab={activeTab} onTabChange={setActiveTab} />
        <EventsGrid activeTab={activeTab} />
      </div>
    </div>
  );
}
