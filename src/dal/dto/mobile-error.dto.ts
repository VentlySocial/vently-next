import { BaseDTO } from "./base.dto";

export interface MobileErrorResponseDTO extends BaseDTO {
    error: string;
    message?: string;
    code?: number;
  }  