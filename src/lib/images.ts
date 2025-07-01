export interface SignedUploadRequest {
    url: string;
    fields: Record<string, string>;
    imageId: string;
}

export interface GenerateSignedUploadRequestParams {
    fileName: string;
    contentType: string;
    fileSize: number;
    maxFileSize?: number; // in bytes
    allowedTypes?: string[];
}

export enum ImageSizes {
    SMALL = 120,
    MEDIUM = 240,
    LARGE = 680,
    XLARGE = 1200
}

export const getImageUrl = (id: string, size: ImageSizes): string => {
    return `${process.env.NEXT_PUBLIC_IMAGES_BASE_URL}${size}/${id}`
}