import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { getImageUrl } from '@/lib/images';
import { UserProfileMenu } from './user-profile-menu';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { useSession } from './session-provider';

export function UserMenuButton({
  currentOrganization,
  currentRole,
  organizations,
  showDashboardLink = false,
  onLogout
}: {
  currentOrganization?: OrganizationDTO;
  currentRole?: string;
  organizations: OrganizationDTO[];
  showDashboardLink?: boolean;
  onLogout: () => void;
}) {
  const { user } = useSession();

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
      currentOrganization={currentOrganization}
      currentRole={currentRole}
      organizations={organizations}
      showDashboardLink={showDashboardLink}
      onLogout={onLogout}
      >
      <div className='bg-purple-500 rounded-full'>
        <Avatar className='cursor-pointer w-[24px] h-[24px]'>
          <AvatarImage
            src={
              user?.profile_photo_id
                ? getImageUrl(user?.profile_photo_id)
                : undefined
            }
            width={24}
            height={24}
          />
          <AvatarFallback><div className="w-[24px] h-[24px] rounded-full bg-purple-500 flex items-center justify-center">{getInitials().toUpperCase()}</div></AvatarFallback>
        </Avatar>
      </div>
    </UserProfileMenu>
  );
}
