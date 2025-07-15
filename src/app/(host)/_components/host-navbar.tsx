'use client';

import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavItem } from '@/components/nav-item';
import { SessionPayload } from '@/lib/session';
import { isMvp } from '@/configs/client-flags';
import { UserMenuButton } from '@/components/user-menu-button';
import { UserDTO } from '@/dal/dto/user.dto';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { useRouter } from 'next/navigation';

export function HostNavbar({
  session,
  user,
  currentOrganization,
  currentRole,
  organizations,
}: {
  session?: SessionPayload;
  user: UserDTO;
  currentOrganization: OrganizationDTO;
  currentRole: string;
  organizations: OrganizationDTO[];
}) {

  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    router.push('/');
  };
 
  return (
    <div className='w-full'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='hidden md:block'>
            <VentlyLogo isWhite={false} />
          </Link>
        
            <div className='bg-[#101010] rounded-xl px-1.5 py-1 flex items-center gap-1'>
              <Link href='/events'>
                <NavItem { ...(pathname.startsWith('/events') && { active: true }) }>Events</NavItem>
              </Link>
              {!isMvp() && <NavItem>Marketing</NavItem>}
              {!isMvp() && <NavItem>Analytics</NavItem>}
              <Link href='/host/settings'>
                <NavItem { ...(pathname.startsWith('/host/settings') && { active: true }) }>Settings</NavItem>
              </Link>
            </div>

            <div className='flex items-center justify-end gap-4 relative'>
              {session && (
                <div className='flex items-center gap-4'>
                  <UserMenuButton user={user} currentOrganization={currentOrganization} currentRole={currentRole} organizations={organizations} showDashboardLink={false} onLogout={handleLogout} />
                </div>
              )}
            </div>

        </div>
      </div>
    </div>
  );
}
