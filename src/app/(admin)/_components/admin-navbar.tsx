'use client';

import { VentlyLogo } from '@/components/vently-logo';
import Link from 'next/link';
import { useSession } from '@/components/session-provider';
import { ArrowLeft } from 'lucide-react';
import { UserMenuButton } from '@/components/user-menu-button';
import { useRouter } from 'next/navigation';

export function AdminNavbar() {
  const { session } = useSession();
  const router = useRouter();

  const handleLogout = () => {
    router.push('/');
  };

  return (
    <div className='bg-neutral-900 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <div className='flex items-center gap-4'>
            <Link href='/' className='hidden md:block'>
              <VentlyLogo isWhite={false} />
            </Link>

            <Link
              href='/dev'
              className='inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'
              aria-label='Back to home'>
              <ArrowLeft className='w-4 h-4' />
              Go back
            </Link>
          </div>
          <div className='flex items-center justify-end gap-4 relative z-60'>
            {session && (
              <div className='flex items-center gap-4'>
                <UserMenuButton
                  organizations={[]}
                  showDashboardLink={true}
                  onLogout={handleLogout}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
