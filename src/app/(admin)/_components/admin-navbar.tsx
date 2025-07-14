'use client';

import { UserMenu } from '@/components/user-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { VentlyLogo } from '@/components/vently-logo';
import Link from 'next/link';
import { SessionPayload } from '@/lib/session';
import { HomeIcon, User } from 'lucide-react';

export function AdminNavbar({
  session,
}: {
  session?: SessionPayload;
}) {


  return (
    <div className='bg-neutral-950 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]'>
      <div className='w-full px-2'>
        <div className='flex items-center justify-between h-20'>
          <Link href='/' className='hidden md:block'>
            <VentlyLogo isWhite={false} />
          </Link>
        
           
            <div className='flex items-center justify-end gap-4 relative z-60'>
              {session && (
                <div className='flex items-center gap-4'>
                  
                  <Link
          href="/dev"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back to home"
        >
          <HomeIcon className="w-4 h-4" />
          Home
        </Link>
                    <UserMenu isLoggedIn={session !== null && session.userId !== undefined}>
                      <Avatar className='size-10 cursor-pointer'>
                        <AvatarFallback><User className='size-4' /></AvatarFallback>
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
