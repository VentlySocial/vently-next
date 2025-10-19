import { BaseDTO } from "./base.dto";
import { PhysicalLocation } from "./physical-location.dto";

export interface MobilePostDTO extends BaseDTO {
  id?: string;
  creator_id: string;
  text: string;
  city_id?: string;
  image_id?: string;
  location?: PhysicalLocation;
  upvotes: number;
  _comments?: MobilePostDTO[];
  deleted: boolean;
  reports: number;
}
