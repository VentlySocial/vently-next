import { config } from "@/configs/config"

export enum ImageSizes {
    SMALL = 120,
    MEDIUM = 240,
    LARGE = 680,
    XLARGE = 1200
}

const getImageUrl = (id: string, size: ImageSizes) : string => {
    return `${config.images.baseUrl}${size}/${id}.jpg`
}

export { getImageUrl }