'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { useSession } from '@/components/session-provider';

import { UserMenuButton } from '@/components/user-menu-button';
import { VentlyButton } from '@/components/vently-button';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from 'next/navigation';

export function ConsumerNavbar() {
  const { session, setSession, setUser } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  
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

          <nav className="hidden md:flex items-center justify-center bg-neutral-900 border border-zinc-600 rounded-full p-1">
          <div className="flex items-center gap-1">
            <Button onClick={() => router.push('/')} variant={pathname == '/' ? 'default' : 'ghost'} className={pathname == '/' ? 'text-black' : 'text-muted-foreground'}>Upcoming</Button>
            <Button onClick={() => router.push('/tickets')} variant={pathname.startsWith('/tickets') ? 'default' : 'ghost'} className={pathname.startsWith('/tickets') ? 'text-black' : 'text-muted-foreground'}>Tickets</Button>
          </div>
        </nav>

          <div className='flex items-center justify-end gap-4'>
            <div className='flex items-center gap-4'>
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
