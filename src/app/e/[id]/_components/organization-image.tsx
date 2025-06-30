
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { VentlyImage } from "@/components/vently-image";
import { Building2 } from "lucide-react";

const OrganizationImage = ({name, logo}: {name :string, logo?: string}) => {
    if (!logo) {
        return (
            <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center">
                <Building2 className="w-8 h-8 text-neutral-400" />
            </div>
        );
    }

    return (
        <Avatar>
        {logo && <VentlyImage id={logo} className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center overflow-hidden">
           
            
        </VentlyImage>}
        <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
    );
};

export default OrganizationImage