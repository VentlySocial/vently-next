
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { VentlyImage } from "@/components/vently-image";

const OrganizationImage = ({name, logo}: {name :string, logo?: string}) => {


    return (
        <Avatar>
        {logo && <VentlyImage id={logo} className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center overflow-hidden">
           
            
        </VentlyImage>}
        <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
    );
};

export default OrganizationImage