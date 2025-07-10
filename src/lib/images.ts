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

export const getImageUrl = (id: string): string => {
    return `${process.env.NEXT_PUBLIC_IMAGES_BASE_URL}${id}`
}