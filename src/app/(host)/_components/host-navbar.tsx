'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavItem } from '@/components/nav-item';
import { useSession } from '@/components/session-provider';
import { isMvp } from '@/configs/client-flags';
import { UserMenuButton } from '@/components/user-menu-button';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { useRouter, redirect } from 'next/navigation';

export function HostNavbar({
  organizations,
}: {
  organizations: OrganizationDTO[];
}) {
  const { session, user, organization } = useSession();



  const pathname = usePathname();
  const router = useRouter();

  if (!user) {
    redirect('/login?forHost')
  }

  const handleLogout = () => {
    router.push('/');
  };

  return (
    <div className='w-full'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <div className='flex items-center gap-4'>
          <Link href='/' className='block'>
            <VentlyLogo isWhite={false} size={45} />
          </Link>
          <div className='text-muted-foreground text-sm font-medium hidden md:block'>Host Dashboard</div>
          </div>

          <div className='bg-[#171717] rounded-xl px-1.5 py-1 flex items-center gap-1'>
            <Link href='/events'>
              <NavItem {...(pathname.startsWith('/events') && { active: true })}>Events</NavItem>
            </Link>
            {!isMvp() && <NavItem>Marketing</NavItem>}
            {!isMvp() && <NavItem>Analytics</NavItem>}
            {organization?.allow_stripe && <Link href='/host/finances'>
              <NavItem {...(pathname.startsWith('/host/finances') && { active: true })}>Finances</NavItem>
            </Link>}
            <Link href='/host/settings'>
              <NavItem {...(pathname.startsWith('/host/settings') && { active: true })}>Settings</NavItem>
            </Link>
          </div>

          <div className='flex items-center justify-end gap-4 relative'>
            {session && (
              <div className='flex items-center gap-4'>
                <UserMenuButton organizations={organizations} showDashboardLink={false} onLogout={handleLogout} />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
