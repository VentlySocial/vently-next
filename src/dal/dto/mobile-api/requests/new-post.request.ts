import { PhysicalLocation } from "../../physical-location.dto";

export interface NewPostRequest {
    text: string;
    city_id?: string;
    image_id?: string;
    location?: PhysicalLocation;
}