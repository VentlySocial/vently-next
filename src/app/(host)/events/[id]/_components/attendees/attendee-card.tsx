import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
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


export const AttendeeCard = ({ name, status, checkedIn, photo }: { name: string, status: string, checkedIn: boolean, photo?: string }) => (
    <Card className="bg-card rounded-2xl">
      <CardContent className="flex flex-col items-center gap-4 p-2">
      <div className='bg-purple-500 rounded-full w-[128px] h-[128px]'>
        <Avatar className='cursor-pointer w-[128px] h-[128px]'>
          <AvatarImage className='rounded-full w-[128px] h-[128px]'
            src={
              photo
                ? getImageUrl(photo)
                : undefined
            }
            width={128}
            height={128}
          />
          <AvatarFallback><div className="w-[128px] h-[128px] rounded-full bg-purple-500 text-5xl flex items-center justify-center">{getInitials(name).toUpperCase()}</div></AvatarFallback>
        </Avatar>
      </div>
        <div className="flex flex-col items-center gap-2">
          <p className="font-bold text-lg text-foreground text-center">{name}</p>
          <div className="flex items-center gap-2">
            <p className="text-base text-muted-foreground">{status}</p>
            <CheckCircle2 className={`w-5 h-5 ${checkedIn ? 'text-green-600 fill-green-50' : 'text-muted-foreground'}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  )