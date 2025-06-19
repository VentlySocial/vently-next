import { HostDocument, HostStatus } from "@/infrastructure/mongodb/models/host";
import { BaseDTO } from "./base-dto";

export interface HostDTO extends BaseDTO {
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_url: string | null;
    date_created: number;
    communities: string[];
    status: HostStatus;
}

export interface UpdateHostDTO extends Partial<Omit<HostDTO, 'date_created' | 'name'>> {
    id: string;
    name?: Partial<{
        first_name?: string;
        last_name?: string;
    }>;
}

export const HostDocumentToDTO = (host: HostDocument): HostDTO => {
    return {
        id: host.id,
        phone_number: host.phone_number,
        name: host.name,
        image_url: host.image_url,
        date_created: host.date_created,
        communities: host.communities.map((community) => community.toString()),
        status: host.status,
    }
}