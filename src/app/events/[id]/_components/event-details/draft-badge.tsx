import { Badge } from "@/components/ui/badge";
import { CircleDashed } from "lucide-react";
import { EventStatus } from "@/dal/dto/event.dto";

function DraftBadge({ status }: { status: EventStatus }) {
    if (status !== EventStatus.DRAFT) return null;
    
    return (
      <Badge 
        variant="outline" 
        className="flex items-center justify-center w-[66px] h-[28px] gap-1 rounded-2xl border border-dashed bg-neutral-800 border-neutral-400 text-white py-1 px-2"
      >
        <CircleDashed className="size-3" />
        <span className="font-sans font-medium text-sm leading-5">Draft</span>
      </Badge>
    );
  }

  
  export default DraftBadge;