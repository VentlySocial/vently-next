import { ProfileVisibility, UserStatus } from "../../user.dto";

export interface UserResponse {
    id: string,
    name: string,
    instagram?: string,
    profile_photo_id?: string,
    profile_visibility: ProfileVisibility,
    status: UserStatus,
    has_logged_in: boolean,
    date_created: Date
}