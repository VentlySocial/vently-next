import { Calendar } from "lucide-react";

const DateSection = () => {
    return (
        <div className="flex gap-4">
            <Calendar className="w-[18px] h-[20px] text-[#A3A3A3]" />
            <div className="flex flex-col gap-[4px]">
            <p className="font-sans text-sm font-medium text-[#A3A3A3]">Thursday, June 12, 2025</p>
                <p className="font-sans text-sm font-medium text-[#A3A3A3]">9:00 PM - 2:00 AM</p>
            </div>
        </div>
    );
}

export default DateSection;