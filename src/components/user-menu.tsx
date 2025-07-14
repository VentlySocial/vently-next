'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, User } from 'lucide-react';
import { logout } from '../app/(host)/events/_actions/logoff';
import Link from 'next/link';

export function UserMenu({
  isLoggedIn,
  children,
}: {
  isLoggedIn: boolean;
  children: React.ReactNode;
}) {
  const handleLogout = async () => {
    await logout();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-30'>
        {isLoggedIn && (
          <>
            <Link href='/host/profile'>
              <DropdownMenuItem className='cursor-pointer'>
                <User className='mr-2 size-4' />
                <span>Profile</span>
              </DropdownMenuItem>
            </Link>

            <DropdownMenuItem
              className='cursor-pointer text-red-400'
              onSelect={handleLogout}>
              <LogOut className='mr-2 size-4 text-red-400' />
              <span>Log out</span>
            </DropdownMenuItem>
          </>
        )}
        {!isLoggedIn && (
          <Link href='/login'>
            <DropdownMenuItem className='cursor-pointer'>
              <span>Log in</span>
            </DropdownMenuItem>
          </Link>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
