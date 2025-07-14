'use client';

import { UserMenu } from '../../../components/user-menu';
import { Avatar, AvatarFallback } from '../../../components/ui/avatar';
import { VentlyLogo } from '../../../components/vently-logo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavItem } from '@/components/nav-item';
import { SessionPayload } from '@/lib/session';
import { User } from 'lucide-react';
import { isMvp } from '@/configs/client-flags';

export function HostNavbar({
  session,
}: {
  session?: SessionPayload;
}) {

  const pathname = usePathname();
 
  return (
    <div className='bg-neutral-950 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]'>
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
              <NavItem { ...(pathname.startsWith('/host') && { active: true }) }>Settings</NavItem>
            </div>

            <div className='flex items-center justify-end gap-4 relative z-60'>
              {session && (
                <div className='flex items-center gap-4'>
                  
            
                    <UserMenu isLoggedIn={session !== null && session.userId !== undefined}>
                      <Avatar className='size-8 cursor-pointer bg-neutral-800'>
                        <AvatarFallback><User className='size-8' /></AvatarFallback>
                      </Avatar>
                    </UserMenu>
                </div>
              )}
            </div>

        </div>
      </div>
    </div>
  );
}
