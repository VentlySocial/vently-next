import { BaseDTO } from './base-dto';

export interface LineupDTO extends BaseDTO {
  name: string;
  imageUrl: string;
  set_time?: Date;
  set_duration?: number; // in minutes
} 