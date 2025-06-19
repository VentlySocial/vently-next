import { BaseDTO } from "./base-dto";

export enum HostStatusDTO {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    INACTIVE = 'inactive',
}

export interface HostDTO extends BaseDTO {
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_url: string | null;
    date_created: number;
    communities: string[];
    status: HostStatusDTO;
}

export interface UpdateHostDTO extends Partial<Omit<HostDTO, 'date_created' | 'name'>> {
    id: string;
    name?: Partial<{
        first_name?: string;
        last_name?: string;
    }>;
}

