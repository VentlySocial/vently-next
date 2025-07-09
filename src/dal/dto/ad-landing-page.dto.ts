import { BaseDTO } from './base.dto';

export interface AdLandingPageDTO extends BaseDTO {
  id?: string;
  keyword: string;
  path: string;
  title: string;
  description: string;
} 