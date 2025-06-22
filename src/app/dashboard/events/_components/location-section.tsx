import { Calendar, MapPin, Pin } from "lucide-react";

const LocationSection = () => {
    return (
        <div className="flex gap-4">
            <MapPin className="w-[18px] h-[20px] text-[#A3A3A3]" />
            <div className="flex flex-col gap-[4px]">
            <p className="font-sans text-sm font-medium text-[#A3A3A3]">F8 1192 Folsom</p>
                <p className="font-sans text-sm font-medium text-[#A3A3A3]">1192 Folsom St, San Francisco, CA</p>
            </div>
        </div>
    );
}

export default LocationSection;