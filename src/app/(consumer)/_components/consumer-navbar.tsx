'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { SessionPayload } from '@/lib/session';
import { VentlyButton } from '@/components/vently-button';

import ConsumerNavBar from './consumer-navbar-events-selector';
import { UserDTO } from '@/dal/dto/user.dto';
import { UserMenuButton } from '@/components/user-menu-button';

export function ConsumerNavbar({
  session,
  user,
  genres
}: {
  session?: SessionPayload;
  user?: UserDTO;
  genres: string[];
}) {
  return (
    <div className='bg-neutral-950 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='hidden md:block'>
            <VentlyLogo isWhite={true} />
          </Link>
          <div
            className={`fixed top-[20px] left-0 right-0 z-48 opacity-85 transition-transform duration-20`}>
            <ConsumerNavBar genres={genres} />
          </div>

          <div className='flex items-center justify-end gap-4 z-60'>
            
              <div className='flex items-center gap-4'>
                <a href='https://about.vently.com/' className='hidden md:block'>
                  <VentlyButton>About Vently</VentlyButton>
                </a>
                {session && (
                  <UserMenuButton user={user} organizations={[]} showDashboardLink={true} />
                )}
              </div>
            
          </div>
        </div>
      </div>
    </div>
  );ß
}
