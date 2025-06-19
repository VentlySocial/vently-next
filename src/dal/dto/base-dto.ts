export interface BaseDTO {
    id: string;
}

export interface UpdateBaseDTO extends Partial<Omit<BaseDTO, 'id'>> {
    id: string;
}