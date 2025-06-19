import { BaseDTO } from "./base-dto";

export interface UserDTO extends BaseDTO {
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_url: string | null;
    community_id: string;
    date_created: number;
    last_active: Date;
    purchases: string[];
    status: UserStatusDTO;
}

export enum UserStatusDTO {    
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    DELETED = 'deleted',
}

export interface UpdateUserDTO extends Partial<Omit<UserDTO, 'id' | 'community_id' | 'date_created' | 'last_active' | 'purchases' | 'status'>> {
    id: string;
}

