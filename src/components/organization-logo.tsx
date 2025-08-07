import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getImageUrl } from '@/lib/images';

export function OrganizationLogo({
  logo_url,
  name,
  size = 56
}: {
  logo_url?: string;
  name?: string;
  size?: number;
}) {
  const getInitials = () => {
    if (!name) return 'U';
    if (name.length > 1) {
      return name.charAt(0) + name.charAt(1);
    }
    if (name.length > 0) {
      return name.charAt(0);
    }
    return 'U';
  };

  return (
    <Avatar className={`cursor-pointer w-[${size}px] h-[${size}px]`}>
      <AvatarImage
        className={`rounded-full w-[${size}px] h-[${size}px]`}
        src={logo_url ? getImageUrl(logo_url) : undefined}
        width={size}
        height={size}
      />
      <AvatarFallback>
        <div className={`w-[${size}px] h-[${size}px] rounded-full bg-blue-500 flex items-center justify-center`}>
          {getInitials().toUpperCase()}
        </div>
      </AvatarFallback>
    </Avatar>
  );
}
