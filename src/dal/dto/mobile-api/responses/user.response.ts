import { ProfileVisibility, UserDTO, UserStatus } from "../../user.dto";

export interface UserResponse {
    id: string,
    name: string,
    instagram?: string,
    profile_photo_id?: string,
    profile_visibility: ProfileVisibility,
    status: UserStatus,
    has_logged_in: boolean,
    date_created: Date,
    notify_of_nearby_plans: boolean
}

export function getUserResponse(user: UserDTO): UserResponse {
    return {
        id: user.id ?? "",
        name: (user.first_name + " " + user.last_name).trim(),
        instagram: user.instagram,
        profile_photo_id: user.profile_photo_id,
        profile_visibility: user.profile_visibility,
        status: user.status,
        has_logged_in: user.has_logged_in,
        date_created: user.date_created,
        notify_of_nearby_plans: user.notify_of_nearby_plans
    }
}