'use client';

import { VentlyLogo } from '@/components/vently-logo';
import Link from 'next/link';

import ConsumerEventsSelector from './consumer-navbar-events-selector';
import { VentlyButton } from '@/components/vently-button';

export function ConsumerEventNavbar({
  genres
}: {
  genres: string[];
}) {

  return (
    <div className='bg-transparent w-full'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='hidden md:block'>
            <VentlyLogo isWhite={true} />
          </Link>
          <Link href="/tickets" className='hidden md:block z-50'>
              <VentlyButton className="rounded-full">
                My Tickets
              </VentlyButton></Link> 
          <div className={`fixed left-0 right-0 z-48 opacity-85 transition-transform duration-20`}>
            <ConsumerEventsSelector genres={genres} />
           
          </div>
           
        </div>
      </div>
    </div>
  );
}
