import Image from "next/image";
import DraftBadge from "./draft-badge";
import { EventStatus } from "@/dal/dto/event.dto";
import { Button } from "@/components/ui/button";
import { MoreVertical, Pen } from "lucide-react";
import DateSection from "./date-section";
import LocationSection from "./location-section";

const EventDetailsCard = () => {
    return (
        <div className="flex flex-col md:flex-row gap-2 w-full bg-[#171717] p-4 rounded-2xl border border-white/10">
            <div className="flex flex-col md:flex-row gap-[24px] w-full">
          
            <div className="relative w-full md:w-[171px] h-[230px] rounded-xl overflow-hidden border border-muted-foreground/50">
                <div className="absolute inset-0 border border-black/50 rounded-xl" />
                <Image 
                    src="/mock/1.jpg" 
                    alt="Event Details" 
                    fill
                    className="object-cover"
                />
            </div>
            <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center gap-2 justify-between w-full">
                    <div className="flex items-center gap-2 ">
                        
                        <h1 className="font-sans font-semibold text-xl leading-none tracking-normal">
                            DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe
                        </h1>
                        <DraftBadge status={EventStatus.DRAFT} />
                    </div>
                    <div className="flex items-center gap-2">
                        <Button 
                            variant="secondary" 
                            className="bg-[#262626] w-[82px] h-9 gap-2 rounded-md py-2 px-4"
                        >
                            <Pen className="size-4 text-[#929292]" />
                            <span className="text-[#929292]">Edit</span>
                        </Button>
                        <MoreVertical color="#929292" className="size-[24px]" />
                    </div>
                </div>
                <div className="flex gap-[36px]">
                    <DateSection />
                    <LocationSection />
                </div>
                <p className="font-sans text-sm font-medium text-[#A3A3A3]">DTE is back to kick off the summer with Adam X and Mike Parker of Sonic Groove, celebrating 30 years of one of the most influential techno labels in the world.</p>
                <br />
                <p className="font-sans text-sm font-medium text-[#A3A3A3]">Adam X delivers a raw, genre-defying fusion of techno deeply rooted in the underground ethos of the early NYC rave scene. His often dark, abrasive, and uncompromising sound, is always dancefloor-focused, and shaped by decades of evolution and experimentation. He was instrumental in pushing acid techno in the '90s and later became a pioneer in merging industrial textures and rhythms with techno frameworks—essentially laying the groundwork for what’s now widely recognized as industrial techno.</p>
            </div>
            </div>
        </div>
    );
}

export default EventDetailsCard;