import { Badge } from "@/components/ui/badge";
import { CircleCheck } from "lucide-react";
import { EventStatus } from "@/dal/dto/event.dto";

function LiveBadge({ status }: { status: EventStatus }) {
    if (status !== EventStatus.ACTIVE) return null;
    
    return (
      <Badge 
        variant="outline" 
        className="flex items-center justify-center w-[66px] h-[28px] gap-1 rounded-2xl border border-solid bg-green-400/10 border-green-300 text-green-300 py-1 px-2"
      >
        <CircleCheck className="size-3 text-green-300 border-green-300" />
        <span className="font-sans font-medium text-sm leading-5">Live</span>
      </Badge>
    );
  }

  
  export default LiveBadge;