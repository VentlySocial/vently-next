import Image from "next/image";
import { Building2, ChevronRight } from "lucide-react";

const OrganizationImage = ({logo}: {logo: string}) => {
    if (!logo) {
        return (
            <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center">
                <Building2 className="w-8 h-8 text-neutral-400" />
            </div>
        );
    }

    return (
        <div className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center overflow-hidden">
            <p className="text-base font-medium text-neutral-400">A</p>
            
        </div>
    );
};

export default OrganizationImage