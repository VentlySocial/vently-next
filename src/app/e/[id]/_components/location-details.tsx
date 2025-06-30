import { PhysicalLocation } from "@/dal/dto/physical-location.dto"
import { MapPin } from "lucide-react"

const LocationDetails = ({location}: {location: PhysicalLocation}) => {
    return (
        <div className="flex gap-[16px]">
        <MapPin className="w-[32px] h-[32px] text-[#A3A3A3]" />
        <div className="flex flex-col gap-[2px]">
        <p className="font-sans text-lg font-medium text-muted-foreground">{location.name}</p>
            <p className="font-sans text-lg font-medium text-muted-foreground">{location.address}, {location.city}, {location.state}</p>
        </div>
    </div>
    )
}

export default LocationDetails