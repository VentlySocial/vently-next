import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

export const AttendeeCard = ({ name, status, checkedIn }: { name: string, status: string, checkedIn: boolean }) => (
    <Card className="bg-card rounded-2xl">
      <CardContent className="flex flex-col items-center gap-4 p-2">
        <Avatar className="w-32 h-32 border-muted">
          <AvatarImage src="https://ui.shadcn.com/placeholder.svg" alt={name} />
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col items-center gap-2">
          <p className="font-bold text-base text-foreground text-center">{name}</p>
          <div className="flex items-center gap-2">
            <p className="text-base text-muted-foreground">{status}</p>
            <CheckCircle2 className={`w-5 h-5 ${checkedIn ? 'text-green-600 fill-green-50' : 'text-muted-foreground'}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  )