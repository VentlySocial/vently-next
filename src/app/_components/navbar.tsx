'use client';

import { Button } from '@/components/ui/button';
import { UserMenu } from '../events/_components/user-menu';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { VentlyLogo } from '../../components/vently-logo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SessionPayload } from '@/lib/session';
import { VentlyButton } from '@/components/vently-button';
import ConsumerNavBar from './consumer-navbar';
import { isMvp } from '@/configs/client-flags';

function NavItem({
  children,
  active = false,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Button
      variant={active ? 'secondary' : 'ghost'}
      className={`h-9 ${
        active
          ? 'bg-zinc-800 text-neutral-50'
          : 'text-neutral-400 hover:text-neutral-50'
      }`}>
      {children}
    </Button>
  );
}

export function Navbar({
  session,
  genres,
}: {
  session?: SessionPayload;
  genres: string[];
}) {
  const pathname = usePathname();
  const isProtectedRoute =
    pathname.startsWith('/events') ||
    pathname.startsWith('/marketing') ||
    pathname.startsWith('/analytics') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/host');

  const isDiscoverRoute = pathname === '/' || pathname.startsWith('/e/');

  return (
    <div className='bg-neutral-950 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link { ...(isProtectedRoute ? { href: '/events' } : { href: '/' }) } className='hidden md:block'>
            <VentlyLogo isWhite={isDiscoverRoute} />
          </Link>
          {isDiscoverRoute && (
            <div
              className={`fixed top-[20px] left-0 right-0 z-48 opacity-85 transition-transform duration-20`}>
              <ConsumerNavBar genres={genres} />
            </div>
          )}
          {isProtectedRoute && (
            <div className='bg-[#101010] rounded-xl px-1.5 py-1 flex items-center gap-1'>
              <Link href='/events'>
                <NavItem { ...(pathname.startsWith('/events') && { active: true }) }>Events</NavItem>
              </Link>
              {!isMvp() && <NavItem>Marketing</NavItem>}
              {!isMvp() && <NavItem>Analytics</NavItem>}
              <NavItem { ...(pathname.startsWith('/host') && { active: true }) }>Settings</NavItem>
            </div>
          )}

          {isProtectedRoute ? (
            <div className='flex items-center gap-4 relative z-60'>
              {session && (
                <div className='flex items-center gap-4'>
                  {!isProtectedRoute && (
                    <Link href='/events'>
                      {' '}
                      <VentlyButton>Dashboard</VentlyButton>
                    </Link>
                  )}

                    <UserMenu>
                      <Avatar className='size-10 cursor-pointer'>
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                    </UserMenu>
                </div>
              )}
            </div>
          ) : (
            <div className='items-center gap-4 hidden md:flex relative z-49'>
              <a href='https://about.vently.com/'>
                <VentlyButton>About Vently</VentlyButton>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
