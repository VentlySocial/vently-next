import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { getImageUrl } from '@/lib/images';
import { UserProfileMenu } from './user-profile-menu';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { useSession } from './session-provider';
import { getAdminOrganizations } from '@/app/_actions/user-actions';
import { useEffect, useState } from 'react';

export function UserMenuButton({
  organizations,
  showDashboardLink = false,
  onLogout
}: {
  organizations: OrganizationDTO[];
  showDashboardLink?: boolean;
  onLogout: () => void;
}) {
  const { user, session } = useSession();
  const [adminOrganizations, setAdminOrganizations] = useState<OrganizationDTO[]>([])

  useEffect(() =>{
    if (session?.isVentlyAdmin) {
      getAdminOrganizations().then(setAdminOrganizations)
    }
  }, [session])

  const getInitials = () => {
    if (!user) return 'U';
    if (
      user.first_name &&
      user.last_name &&
      user.first_name.length > 0 &&
      user.last_name.length > 0
    ) {
      return user.first_name.charAt(0) + user.last_name.charAt(0);
    }
    if (user.first_name && user.first_name.length > 1) {
      return user.first_name.charAt(0) + user.first_name.charAt(1);
    }
    if (user.first_name && user.first_name.length > 0) {
      return user.first_name.charAt(0);
    }
    return 'U';
  };

  return (
    <UserProfileMenu
      organizations={organizations}
      showDashboardLink={showDashboardLink}
      onLogout={onLogout}
      isVentlyAdmin={session?.isVentlyAdmin}
      adminOrganizations={adminOrganizations}
      >
      <div className='bg-purple-500 rounded-full w-[32px] h-[32px]'>
        <Avatar className='cursor-pointer w-[32px] h-[32px]'>
          <AvatarImage className='rounded-full w-[32px] h-[32px]'
            src={
              user?.profile_photo_id
                ? getImageUrl(user?.profile_photo_id)
                : undefined
            }
            width={32}
            height={32}
          />
          <AvatarFallback><div className="w-[32px] h-[32px] rounded-full bg-purple-500 flex items-center justify-center">{getInitials().toUpperCase()}</div></AvatarFallback>
        </Avatar>
      </div>
    </UserProfileMenu>
  );
}
