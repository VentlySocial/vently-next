'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { SessionPayload } from '@/lib/session';
import { VentlyButton } from '@/components/vently-button';

import { UserDTO } from '@/dal/dto/user.dto';
import { UserMenuButton } from '@/components/user-menu-button';

export function ConsumerNavbar({
  session,
  user
}: {
  session?: SessionPayload;
  user?: UserDTO;
}) {

  const handleLogout = () => {
    session = undefined;
    user = undefined;
  };

  return (
    <div className='bg-neutral-900 w-full'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='hidden md:block'>
            <VentlyLogo isWhite={true} />
          </Link>

          <div className='flex items-center justify-end gap-4'>
            
              <div className='flex items-center gap-4'>
                <a href='https://about.vently.com/' className='hidden md:block'>
                  <VentlyButton>About Vently</VentlyButton>
                </a>
                {session && (
                  <UserMenuButton user={user} organizations={[]} showDashboardLink={true} onLogout={handleLogout} />
                )}
              </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
