export enum ImageSizes {
    SMALL = 120,
    MEDIUM = 240,
    LARGE = 680,
    XLARGE = 1200
}

const getImageUrl = (id: string, size: ImageSizes) : string => {
    return `${process.env.IMAGES_BASE_URL}${size}/${id}.jpg`
}

export { getImageUrl }