'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { useSession } from '@/components/session-provider';

import { UserMenuButton } from '@/components/user-menu-button';
import { VentlyButton } from '@/components/vently-button';

export function ConsumerNavbar() {
  const { session, setSession, setUser } = useSession();

  const handleLogout = () => {
    setSession(null);
    setUser(null);
  };

  return (
    <div className='bg-transparent w-full'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='block'>
            <VentlyLogo isWhite={true} size={45} />
          </Link>

          <div className='flex items-center justify-end gap-4'>
            <div className='flex items-center gap-4'>
              {session && (
                <UserMenuButton organizations={[]} showDashboardLink={true} onLogout={handleLogout} />
              )}
              {!session && <Link href="/tickets" className='hidden md:block z-50  '>
                <VentlyButton className="rounded-full">
                  My Tickets
                </VentlyButton></Link>  
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
