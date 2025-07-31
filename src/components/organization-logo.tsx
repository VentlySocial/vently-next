import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getImageUrl } from '@/lib/images';

export function OrganizationLogo({
  logo_url,
  name,
}: {
  logo_url?: string;
  name?: string;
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
    <Avatar className='cursor-pointer w-[56px] h-[56px]'>
      <AvatarImage
        className='rounded-full w-[56px] h-[56px]'
        src={logo_url ? getImageUrl(logo_url) : undefined}
        width={56}
        height={56}
      />
      <AvatarFallback>
        <div className='w-[56px] h-[56px] rounded-full bg-blue-500 flex items-center justify-center'>
          {getInitials().toUpperCase()}
        </div>
      </AvatarFallback>
    </Avatar>
  );
}
