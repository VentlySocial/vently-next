import { UserResponse } from "./user.response";

export interface NewProfileResponse {
    user: UserResponse,
    token: string
}