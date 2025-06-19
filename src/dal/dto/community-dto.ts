import { BaseDTO } from "./base-dto";
import { CommunityDocument, CommunityStatus } from "@/infrastructure/mongodb/models/community";
import { Location } from "@/infrastructure/mongodb/models/location";

export interface CommunityDTO extends BaseDTO {
    name: string;
    image_url: string | null;
    owner: string;
    location: Location;
    date_created: number;
    admins: string[];
    status: CommunityStatus;
}

export interface UpdateCommunityDTO extends Partial<Omit<CommunityDTO, 'id' | 'status'>> {
    id: string;
}

export const CommunityDocumentToDTO = (community: CommunityDocument): CommunityDTO => {
    return {
        id: community.id,
        name: community.name,
        image_url: community.image_url,
        owner: community.owner.toString(),
        location: community.location,
        date_created: community.date_created,
        admins: community.admins.map((admin) => admin.toString()),
        status: community.status,
    }
}