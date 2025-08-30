export interface ContactResponse {
    phone_number: string;
    user_id: string;
    name: string;
    photo_id?: string
    is_on_app: boolean;
}