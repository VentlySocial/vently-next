export interface ContactRequest {
    phone_number: string;
    first_name: string;
    last_name?: string;
}

export interface AddContactRequest {
    phone_number: string;
    name: string;
    photo_id?: string;
}