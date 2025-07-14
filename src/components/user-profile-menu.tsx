import { UserDTO } from "@/dal/dto/user.dto";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { getImageUrl } from "@/lib/images";
import { Separator } from "./ui/separator";
import { OrganizationDTO } from "@/dal/dto/organization.dto";
import Link from "next/link";
import { logout } from "@/app/_actions/user-actions";

export default function ProfileHeader({user}: {user: UserDTO}) {

    const getInitials = () => {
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

      const formatPhoneNumber = (phoneNumber: string) => {
        if (!phoneNumber) return '';
        phoneNumber = phoneNumber.replace("+1", '');
        if (phoneNumber.length === 10) {
          return phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
        }
        return phoneNumber;
      };

    return (
      <div className="w-full flex items-center gap-3 p-2 bg-neutral-800">
        <Avatar>
          <AvatarImage src={user.profile_photo_id ? getImageUrl(user.profile_photo_id) : undefined} alt={user.first_name + ' ' + user.last_name} />
          <AvatarFallback>{getInitials().toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <p className="text-base font-medium text-foreground">
            {user.first_name + ' ' + user.last_name}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatPhoneNumber(user.phone_number)}
          </p>
        </div>
      </div>
    );
  }

  export function OrganizationHeader({organization, role}: {organization: OrganizationDTO, role: string}) {

    const getInitials = () => {
        if (
          organization.name &&
          organization.name.length > 0
        ) {
          return organization.name.charAt(0) + organization.name.charAt(1);
        }
        
        return 'O';
      };

    return (
      <div className="w-full flex items-center gap-3 p-2 bg-neutral-800">
        <Avatar>
          <AvatarImage src={organization.logo_url ? getImageUrl(organization.logo_url) : undefined} alt={organization.name} />
          <AvatarFallback>{getInitials().toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <p className="text-base font-medium text-foreground">
            {organization.name}
          </p>
          <p className="text-sm text-muted-foreground">
            {role}
          </p>
        </div>
      </div>
    );
  }


export function UserProfileMenu({children, user, currentOrganization, currentRole, organizations, showDashboardLink}: {children: React.ReactNode, user?: UserDTO, currentOrganization?: OrganizationDTO, currentRole?: string, organizations: OrganizationDTO[], showDashboardLink?: boolean}) {

  const handleLogout = async () => {
    await logout();
  };

    return (
        
    <Popover>
    <PopoverTrigger>{children}</PopoverTrigger>
    <PopoverContent className="w-full">
      {user && (
        <div className="flex flex-col items-start gap-4">
          <div className="space-y-2">
           <ProfileHeader user={user} />
          </div>
          <div className="flex flex-col items-start ßgap-2">
            <div className="flex flex-col items-start gap-4">
              <Link href="/settings">My profile</Link>
              {showDashboardLink && <Link href="/events">Host dashboard</Link>}
              <Link href="/" onClick={handleLogout}>Sign out</Link>
            </div>

          </div>

          {currentOrganization && currentRole && (
            <div className="space-y-2">
                <>
                <Separator className="my-2 bg-neutral-800" />
                <OrganizationHeader organization={currentOrganization} role={currentRole} /></>
              
            </div>
          )}
          {organizations.length > 0 && (
            <div className="space-y-2">
              <div>Switch Organizations</div>
              {organizations.map((organization) => (
               <Link key={organization.id} href={`/host/settings/${organization.id}`}>{organization.name}</Link>
              ))}
            </div>
          )}
        </div>)}

        {!user && (
          <div className="space-y-2">
            <Link href="/login">Login / sign up</Link>
          </div>
        )}
      </PopoverContent>
      </Popover>
  )
}