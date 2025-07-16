'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { useSession } from '@/components/session-provider';
import { VentlyButton } from '@/components/vently-button';

import { UserMenuButton } from '@/components/user-menu-button';

export function ConsumerNavbar() {
  const { session, setSession, setUser } = useSession();

  const handleLogout = () => {
    setSession(null);
    setUser(null);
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
                <UserMenuButton organizations={[]} showDashboardLink={true} onLogout={handleLogout} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
