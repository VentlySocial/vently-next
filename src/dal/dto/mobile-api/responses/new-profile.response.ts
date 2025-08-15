import { UserDTO } from "../../user.dto";

export interface NewProfileResponse {
    user: UserDTO,
    token: string
}