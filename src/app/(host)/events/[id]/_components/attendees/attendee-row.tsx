import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getImageUrl } from "@/lib/images";
import { CheckCircle2 } from "lucide-react";

const getInitials = (name: string) => {
  if (
    name.length > 0
  ) {
    return name.charAt(0) + name.charAt(1);
  }
  if (name.length > 1) {
    return name.charAt(0) + name.charAt(1);
  }
  if (name.length > 0) {
    return name.charAt(0);
  }
  return 'U';
};

export const AttendeeRow = ({ name, photo, status, checkedIn }: { name: string, photo?: string, status: string, checkedIn: boolean }) => (


  
    <div className="flex items-center justify-between p-4 border-b bg-card border-border">
      <div className="flex items-center gap-4">
      <div className='bg-purple-500 rounded-full w-[32px] h-[32px]'>
        <Avatar className='cursor-pointer w-[32px] h-[32px]'>
          <AvatarImage className='rounded-full w-[32px] h-[32px]'
            src={
              photo
                ? getImageUrl(photo)
                : undefined
            }
            width={32}
            height={32}
          />
          <AvatarFallback><div className="w-[32px] h-[32px] rounded-full bg-purple-500 flex items-center justify-center">{getInitials(name).toUpperCase()}</div></AvatarFallback>
        </Avatar>
      </div>
        <p className="text-base text-foreground">{name}</p>
      </div>
      <div className="flex items-center gap-2">
        <p className="text-base text-muted-foreground">{status}</p>
        <CheckCircle2 className={`w-5 h-5 ${checkedIn ? 'text-green-600 fill-green-50' : 'text-muted-foreground'}`} />
      </div>
    </div>
  )