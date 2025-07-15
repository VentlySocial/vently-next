'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { SessionPayload } from '@/lib/session';
import { VentlyButton } from '@/components/vently-button';

import ConsumerEventsSelector from './consumer-navbar-events-selector';
import { UserDTO } from '@/dal/dto/user.dto';
import { UserMenuButton } from '@/components/user-menu-button';
import { useState } from 'react';

export function ConsumerEventNavbar({
  session,
  user,
  genres
}: {
  session?: SessionPayload;
  user?: UserDTO;
  genres: string[];
}) {

  const [currentUser, setCurrentUser] = useState<UserDTO | undefined>(user);

  const handleLogout = () => {
    console.log('handleLogout');
    setCurrentUser(undefined);
  };

  return (
    <div className='bg-neutral-900 w-full'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='block'>
            <VentlyLogo isWhite={true} />
          </Link>
          <div
            className={`fixed top-[4px] left-0 right-0 z-48 opacity-85 transition-transform duration-20`}>
            <ConsumerEventsSelector genres={genres} />
          </div>

          <div className='flex items-center justify-end gap-4 z-60'>
            
              <div className='flex items-center gap-4'>
                <a href='https://about.vently.com/' className='hidden md:block'>
                  <VentlyButton>About Vently</VentlyButton>
                </a>
                {session && (
                  <UserMenuButton user={currentUser} organizations={[]} showDashboardLink={true} onLogout={handleLogout} />
                )}
              </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
