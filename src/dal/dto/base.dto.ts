export interface BaseDTO {
    id?: string;
    created_at?: Date;
    updated_at?: Date;
}

export interface UpdateBaseDTO {
    id: string;
    updated_at?: Date;
}
