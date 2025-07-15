import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { UserDTO } from '@/dal/dto/user.dto';
import { getImageUrl } from '@/lib/images';
import { UserProfileMenu } from './user-profile-menu';
import { OrganizationDTO } from '@/dal/dto/organization.dto';

export function UserMenuButton({
  user,
  currentOrganization,
  currentRole,
  organizations,
  showDashboardLink = false,
  onLogout
}: {
  user?: UserDTO;
  currentOrganization?: OrganizationDTO;
  currentRole?: string;
  organizations: OrganizationDTO[];
  showDashboardLink?: boolean;
  onLogout: () => void;
}) {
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
      user={user}
      currentOrganization={currentOrganization}
      currentRole={currentRole}
      organizations={organizations}
      showDashboardLink={showDashboardLink}
      onLogout={onLogout}
      >
      <div className='bg-neutral-800 rounded-full p-2 w-12 h-12 flex items-center justify-center'>
        <Avatar className='cursor-pointer w-8 h-8 flex items-center justify-center'>
          <AvatarImage
            src={
              user?.profile_photo_id
                ? getImageUrl(user?.profile_photo_id)
                : undefined
            }
          />
          <AvatarFallback>{getInitials().toUpperCase()}</AvatarFallback>
        </Avatar>
      </div>
    </UserProfileMenu>
  );
}
