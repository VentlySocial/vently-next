import { Badge } from "@/components/ui/badge";

function SeriesBadge() {
    return (
      <Badge 
        variant="outline" 
        className="flex items-center justify-center w-[66px] h-[28px] gap-1 rounded-2xl border border-solid bg-red-400/10 border-red-300 text-red-300 py-1 px-2"
      >
        <span className="font-sans font-medium text-sm leading-5">Series</span>
      </Badge>
    );
  }

  
  export default SeriesBadge;