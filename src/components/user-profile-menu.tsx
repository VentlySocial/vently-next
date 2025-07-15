'use client';

import { UserDTO } from '@/dal/dto/user.dto';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getImageUrl } from '@/lib/images';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import Link from 'next/link';
import { logout, switchOrg } from '@/app/_actions/user-actions';
import { useEffect, useState } from 'react';
import { OrganizationSwitcherDialog } from './organization-switcher';
import { useRouter } from 'next/navigation';

export default function ProfileHeader({ user }: { user: UserDTO }) {
  return (
    <div className='w-full flex items-center gap-3 p-2 bg-neutral-800'>
      <div className='flex flex-col'>
        <p className='text-base font-medium text-foreground'>
          {user.first_name + ' ' + user.last_name}
        </p>
        <p className='text-sm text-muted-foreground'>
          {user.phone_number}
        </p>
      </div>
    </div>
  );
}

export function OrganizationHeader({
  organization,
  role,
}: {
  organization: OrganizationDTO;
  role: string;
}) {
  const getInitials = () => {
    if (organization.name && organization.name.length > 0) {
      return organization.name.charAt(0) + organization.name.charAt(1);
    }

    return 'O';
  };

  return (
    <div className='w-full flex items-center gap-3 p-2 bg-neutral-800'>
      <Avatar>
        <AvatarImage
          src={
            organization.logo_url
              ? getImageUrl(organization.logo_url)
              : undefined
          }
          alt={organization.name}
        />
        <AvatarFallback>{getInitials().toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className='flex flex-col'>
        <p className='text-base font-medium text-foreground'>
          {organization.name}
        </p>
        <p className='text-sm text-muted-foreground'>{role}</p>
      </div>
    </div>
  );
}

export function UserProfileMenu({
  children,
  user,
  currentOrganization,
  currentRole,
  organizations,
  showDashboardLink,
}: {
  children: React.ReactNode;
  user?: UserDTO;
  currentOrganization?: OrganizationDTO;
  currentRole?: string;
  organizations: OrganizationDTO[];
  showDashboardLink?: boolean;
}) {
  const router = useRouter();

  const [profileLinks, setProfileLinks] = useState<
    { label: string; href: string }[]
  >([]);

  const [switcherOpen, setSwitcherOpen] = useState(false);

  const handleOrganizationSelect = (organization: OrganizationDTO) => {
    setSwitcherOpen(false);
    switchOrg(organization.id!);
    router.push('/events');
  };

  useEffect(() => {
    const links = [];

    if (user) {
      links.push({ label: 'My profile', href: '/settings' });
      if (showDashboardLink) {
        links.push({ label: 'Host dashboard', href: '/events' });
      }
      links.push({ label: 'Sign out', href: '/', onClick: handleLogout });
    } else {
      links.push({ label: 'Login / sign up', href: '/login' });
    }
    setProfileLinks(links);
  }, [user, showDashboardLink]);

  const getInitials = () => {
    if (
      user?.first_name &&
      user?.last_name &&
      user?.first_name.length > 0 &&
      user?.last_name.length > 0
    ) {
      return user.first_name.charAt(0) + user.last_name.charAt(0);
    }
    if (user?.first_name && user?.first_name.length > 1) {
      return user.first_name.charAt(0) + user.first_name.charAt(1);
    }
    if (user?.first_name && user?.first_name.length > 0) {
      return user.first_name.charAt(0);
    }
    return 'U';
  };

  const getOrgInitials = () => {
    if (
      currentOrganization &&
      currentOrganization.name &&
      currentOrganization.name.length > 0
    ) {
      return (
        currentOrganization.name.charAt(0) + currentOrganization.name.charAt(1)
      );
    }

    return 'U';
  };

  const formatPhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) return '';
    phoneNumber = phoneNumber.replace('+1', '');
    if (phoneNumber.length === 10) {
      return phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    }
    return phoneNumber;
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <Popover>
      <PopoverTrigger>{children}</PopoverTrigger>
      <PopoverContent className='w-full bg-neutral-900 border-1 border-neutral-800 rounded-2xl'>
        {user && (
          <>
            <div className=''>
              <div className='flex items-center gap-4 mb-4'>
                <Avatar>
                  <AvatarImage
                    src={
                      user.profile_photo_id
                        ? getImageUrl(user.profile_photo_id)
                        : undefined
                    }
                    alt={user.first_name + ' ' + user.last_name}
                  />
                  <AvatarFallback>{getInitials().toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className='grid gap-0.5'>
                  <p className='font-medium text-foreground'>
                    {user.first_name + ' ' + user.last_name}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    {formatPhoneNumber(user.phone_number)}
                  </p>
                </div>
              </div>
              {profileLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                  {link.label}
                </Link>
              ))}
            </div>
            { !showDashboardLink && (
            <div className='border-t mt-4'>
              <div className='flex items-center gap-4 mt-4 mb-4'>
                <Avatar>
                  <AvatarImage
                    src={
                      currentOrganization?.logo_url
                        ? getImageUrl(currentOrganization.logo_url)
                        : undefined
                    }
                    alt={currentOrganization?.name}
                  />
                  <AvatarFallback>
                    {getOrgInitials().toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className='grid gap-0.5'>
                  <p className='font-medium text-foreground'>
                    {currentOrganization?.name}
                  </p>
                  <p className='text-sm text-muted-foreground'>{currentRole}</p>
                </div>
              </div>
              <Link
                    href={'/host/settings'}
                    className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                    Organization settings
                  </Link>
              {organizations.length > 1 && (
                  <OrganizationSwitcherDialog
                    open={switcherOpen}
                    organizations={organizations}
                    selectedOrganizationId={currentOrganization?.id}
                    onSelect={handleOrganizationSelect}
                    onClose={() => setSwitcherOpen(false)}>
                    <div className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                      Switch organization
                    </div>
                  </OrganizationSwitcherDialog>
              )}
              <Link
                    href={'/login?newOrg=true'}
                    className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                    Create organization
                  </Link>
            </div>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
