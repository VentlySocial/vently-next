import { ChevronRight } from "lucide-react"
import OrganizationImage from "./organization-image"

const OrganizationSection = () => {
    return (
        <div className="flex items-center gap-[12px]">
            <OrganizationImage logo="https://images.dev.vently.com/680/" />
            <div className="flex flex-col">

            {/**TODO: make clickable to lead to organization page */}
            <div className="flex items-center gap-[6px]">
                <p className="text-base font-medium ">Organization Name</p>
                <ChevronRight className="h-[24px] w-[24px] text-muted-foreground" />
            </div>
            </div>
        </div>
    )
}

export default OrganizationSection