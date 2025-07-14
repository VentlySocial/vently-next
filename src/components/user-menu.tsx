'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { logout } from '../app/(host)/events/_actions/logoff';
import Link from 'next/link';
import { Separator } from '@radix-ui/react-select';

export function UserMenu({
  isLoggedIn,
  children,
  isVentlyAdmin,
  isHost,
  hasMultipleOrganizations,
}: {
  isLoggedIn: boolean;
  isVentlyAdmin: boolean;
  isHost: boolean;
  hasMultipleOrganizations: boolean;
  children: React.ReactNode;
}) {
  const handleLogout = async () => {
    await logout();
  };

  return (


    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-56'>
        {isLoggedIn && (
          <>
            <Link href='/settings'>
              <DropdownMenuItem className='cursor-pointer'>
                Profile
              </DropdownMenuItem>
            </Link>

            {isHost && (
              <>
                <Separator className='my-2 bg-neutral-800' />

                <Link href='/host/settings'>
                  <DropdownMenuItem className='cursor-pointer'>
                    Organization Settings
                  </DropdownMenuItem>
                </Link>
              </>
            )}

            {hasMultipleOrganizations && (
              <>
                <DropdownMenuItem className='cursor-pointer'>
                  Switch Organization
                </DropdownMenuItem>
              </>
            )}

            {isVentlyAdmin && (
              <>
                <Separator className='my-2 bg-neutral-800' />

                <Link href='/dev'>
                  <DropdownMenuItem className='cursor-pointer'>
                    Admin Pages
                  </DropdownMenuItem>
                </Link>
              </>
            )}

            <Separator className='my-2 bg-neutral-800' />

            <DropdownMenuItem
              className='cursor-pointer text-red-400'
              onSelect={handleLogout}>
              ßLog out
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
