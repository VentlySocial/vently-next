import { ProfileVisibility } from "../../user.dto";

export interface UpdateProfileRequest {
    name: string;
    profile_visibility: ProfileVisibility;
    profile_photo_id?: string;
    instagram?: string;
    notify_of_nearby_plans?: boolean;
}