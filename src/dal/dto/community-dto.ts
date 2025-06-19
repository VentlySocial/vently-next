import { BaseDTO } from "./base-dto";
import { LocationDTO } from "./event-dto";

export enum CommunityStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    INACTIVE = 'inactive',
}

export interface CommunityDTO extends BaseDTO {
    name: string;
    image_url: string | null;
    owner: string;
    location: LocationDTO;
    date_created: number;
    admins: string[];
    status: CommunityStatus;
}

export interface UpdateCommunityDTO extends Partial<Omit<CommunityDTO, 'id' | 'status'>> {
    id: string;
}
