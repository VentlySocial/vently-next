import { BaseDTO } from "./base-dto";
import { UserDocument, UserStatus } from "@/infrastructure/mongodb/models/user";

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
    status: UserStatus;
}

export interface UpdateUserDTO extends Partial<Omit<UserDTO, 'id' | 'community_id' | 'date_created' | 'last_active' | 'purchases' | 'status'>> {
    id: string;
}

export const UserDocumentToDTO = (user: UserDocument): UserDTO => {
    return {
        id: user.id,
        phone_number: user.phone_number,
        name: user.name,
        image_url: user.image_url,
        community_id: user.community_id.toString(),
        date_created: user.date_created,
        last_active: user.last_active,
        purchases: user.purchases.map((purchase) => purchase.toString()),
        status: user.status,
    }
}