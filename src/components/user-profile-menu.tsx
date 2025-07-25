'use client';

import { OrganizationRole, UserDTO } from '@/dal/dto/user.dto';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getImageUrl } from '@/lib/images';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import Link from 'next/link';
import { logout, switchOrg } from '@/app/_actions/user-actions';
import { useCallback, useEffect, useState } from 'react';
import { OrganizationSwitcherDialog } from './organization-switcher';
import { useRouter } from 'next/navigation';
import { useSession } from './session-provider';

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
  role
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
  showDashboardLink,
  organizations,
  isVentlyAdmin,
  adminOrganizations,
  onLogout,
}: {
  children: React.ReactNode;
  organizations: OrganizationDTO[];
  isVentlyAdmin?: boolean;
  adminOrganizations?: OrganizationDTO[];
  showDashboardLink?: boolean;
  onLogout: () => void;
}) {

  const { user, organization, organizationRole, setOrganization, setOrganizationRole, setSession } = useSession();

  const router = useRouter();
  const [valCurrentOrganization, setValCurrentOrganization] = useState<OrganizationDTO | undefined>(organization ?? undefined);
  const [valCurrentRole, setValCurrentRole] = useState<string | undefined>(organizationRole?.toString());
  const [valOrganizations, setValOrganizations] = useState<OrganizationDTO[]>(organizations);
  const [valShowDashboardLink, setValShowDashboardLink] = useState<boolean>(showDashboardLink || false);
  const [valUser, setValUser] = useState<UserDTO | undefined>(user || undefined);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setValCurrentOrganization(organization ?? undefined);
    setValCurrentRole(organizationRole?.toString());
  }, [organization, organizationRole]);

  useEffect(() => {
    setValUser(user ?? undefined);
  }, [user]);

  const [profileLinks, setProfileLinks] = useState<
    { label: string; href: string, onClick?: () => void }[]
  >([]);

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [adminSwitcherOpen, setAdminSwitcherOpen] = useState(false);

  const handleOrganizationSelect = async (organization: OrganizationDTO) => {
    setSwitcherOpen(false)
    setAdminSwitcherOpen(false)
    setOpen(false)
    setValCurrentOrganization(organization)
    setOrganization(organization)
    const session = await switchOrg(organization.id!)
    if (session) {
      setOrganizationRole(session.hostOrganizations.find(o => o.organization_id === organization.id)?.role ?? OrganizationRole.ADMIN)
      setSession(session)
    }
    router.push('/events');
    router.refresh();
  };

  const handleLogout = useCallback(async () => {
    await logout();
    setValUser(undefined);
    setValCurrentOrganization(undefined);
    setValCurrentRole(undefined);
    setValOrganizations([]);
    setValShowDashboardLink(false);
    onLogout();
  }, [onLogout]);

  useEffect(() => {
    const links = [];

    if (valUser) {
      links.push({ label: 'My profile', href: '/settings' });
      links.push({ label: 'My tickets', href: '/tickets' });
      if (valShowDashboardLink) {
        links.push({ label: 'Host dashboard', href: '/events' });
      } 
      if (!valShowDashboardLink && valCurrentOrganization) {
        links.push({ label: 'Discover events', href: '/' });
      }
      
      if (!valCurrentOrganization && !valShowDashboardLink) {
        links.push({ label: 'Create organization', href: '/login?newOrg=true&forHost=true' });
      }
      links.push({ label: 'Sign out', href: '/', onClick: handleLogout });
    } else {
      links.push({ label: 'Login / sign up', href: '/login' });
    }
    setProfileLinks(links);
  }, [valShowDashboardLink, handleLogout, valUser, valCurrentOrganization]);

  const getInitials = () => {
    if (
      valUser?.first_name &&
      valUser?.last_name &&
      valUser?.first_name.length > 0 &&
      valUser?.last_name.length > 0
    ) {
      return valUser.first_name.charAt(0) + valUser.last_name.charAt(0);
    }
    if (valUser?.first_name && valUser?.first_name.length > 1) {
      return valUser.first_name.charAt(0) + valUser.first_name.charAt(1);
    }
    if (valUser?.first_name && valUser?.first_name.length > 0) {
      return valUser.first_name.charAt(0);
    }
    return 'U';
  };

  const getOrgInitials = () => {
    if (
      valCurrentOrganization &&
      valCurrentOrganization.name &&
      valCurrentOrganization.name.length > 0
    ) {
      return (
        valCurrentOrganization.name.charAt(0) + valCurrentOrganization.name.charAt(1)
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>{children}</PopoverTrigger>
      <PopoverContent className='w-full bg-neutral-900 border-1 border-neutral-800 rounded-2xl'>
        {valUser && (
          <>
            <div className=''>
              <div className='flex items-center gap-4 mb-4'>
                <Avatar>
                  <AvatarImage
                    src={
                      valUser.profile_photo_id
                        ? getImageUrl(valUser.profile_photo_id)
                        : undefined
                    }
                    alt={valUser.first_name + ' ' + valUser.last_name}
                  />
                  <AvatarFallback><div className="w-full h-full rounded bg-purple-500 flex items-center justify-center">{getInitials().toUpperCase()}</div></AvatarFallback>
                </Avatar>
                <div className='grid gap-0.5'>
                  <p className='font-medium text-foreground'>
                    {valUser.first_name + ' ' + valUser.last_name}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    {formatPhoneNumber(valUser.phone_number)}
                  </p>
                </div>
              </div>
              {profileLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={()=>{  if (link.onClick) { link.onClick(); setOpen(false); } }}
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
                      valCurrentOrganization?.logo_url
                        ? getImageUrl(valCurrentOrganization.logo_url)
                        : undefined
                    }
                    alt={valCurrentOrganization?.name}
                  />
                  <AvatarFallback>
                    <div className="w-full h-full rounded bg-blue-500 flex items-center justify-center">{getOrgInitials().toUpperCase()}</div>
                  </AvatarFallback>
                </Avatar>
                <div className='grid gap-0.5'>
                  <p className='font-medium text-foreground'>
                    {valCurrentOrganization?.name}
                  </p>
                  <p className='text-sm text-muted-foreground'>{valCurrentRole}</p>
                </div>
              </div>
              <Link
                    href={'/host/settings'} onClick={() => setOpen(false)}
                    className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                    Organization settings
                  </Link>
              {organizations.length > 1 && (
                  <OrganizationSwitcherDialog
                    open={switcherOpen}
                    organizations={valOrganizations}
                    selectedOrganizationId={valCurrentOrganization?.id}
                    onSelect={handleOrganizationSelect}
                    onClose={() => setSwitcherOpen(false)}
                    onChange={(isOpen) => setSwitcherOpen(isOpen)}>
                    <div className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50 cursor-pointer' onClick={() => setSwitcherOpen(true)}>
                      Switch organization
                    </div>
                  </OrganizationSwitcherDialog>
              )}
              <Link
                    href={'/login?newOrg=true&forHost=true'} onClick={() => setOpen(false)}
                    className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                    Create organization
                  </Link>
            </div>
            )}
            {isVentlyAdmin && (
              <div className='border-t mt-4'>
                <div className='flex items-center gap-4 mt-4 mb-4'>
                <div className='grid gap-0.5'>
                  <p className='font-medium text-foreground'>
                    Vently Administrator
                  </p>
                </div>
                </div>
                <Link href={'/dev'} className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50'>
                  Admin dashboard
                </Link>
                <OrganizationSwitcherDialog
                    open={adminSwitcherOpen}
                    organizations={adminOrganizations ?? []}
                    selectedOrganizationId={valCurrentOrganization?.id}
                    onSelect={handleOrganizationSelect}
                    onClose={() => setAdminSwitcherOpen(false)}
                    onChange={(isOpen) => setAdminSwitcherOpen(isOpen)}>
                    <div className='block px-2 py-2 text-base font-medium text-muted-foreground rounded-md hover:bg-accent/50 cursor-pointer' onClick={() => setAdminSwitcherOpen(true)}>
                      Impersonate organization
                    </div>
                  </OrganizationSwitcherDialog>
              </div>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
