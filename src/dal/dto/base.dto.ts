export interface BaseDTO {
    _id?: string;
    created_at?: Date;
    updated_at?: Date;
}

export interface UpdateBaseDTO {
    _id: string;
    updated_at?: Date;
}
