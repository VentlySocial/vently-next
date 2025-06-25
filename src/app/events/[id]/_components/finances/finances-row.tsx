import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle2 } from "lucide-react";

export const AttendeeRow = ({ name, status, checkedIn }: { name: string, status: string, checkedIn: boolean }) => (
    <div className="flex items-center justify-between p-4 border-b bg-card border-border">
      <div className="flex items-center gap-4">
        <Avatar className="w-6 h-6">
          <AvatarImage src="https://ui.shadcn.com/placeholder.svg" alt={name} />
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <p className="text-base text-foreground">{name}</p>
      </div>
      <div className="flex items-center gap-2">
        <p className="text-base text-muted-foreground">{status}</p>
        <CheckCircle2 className={`w-5 h-5 ${checkedIn ? 'text-green-600 fill-green-50' : 'text-muted-foreground'}`} />
      </div>
    </div>
  )