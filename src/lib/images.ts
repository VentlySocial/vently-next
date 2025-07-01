import { extractColors } from 'extract-colors'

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

export const extractColorFromImage = async (imageInput: string | Blob): Promise<string> => {
    try {
        let arrayBuffer: ArrayBuffer;
        
        if (typeof imageInput === 'string') {
            // Handle URL string
            const response = await fetch(imageInput);
            arrayBuffer = await response.arrayBuffer();
        } else {
            // Handle Blob directly
            arrayBuffer = await imageInput.arrayBuffer();
        }
        
        const buffer = Buffer.from(arrayBuffer);
        // Convert buffer to Uint8Array
        const data = new Uint8Array(buffer);
        
        // Get image dimensions (simplified - in a real app, you'd want to get actual dimensions)
        // For now, we'll use a reasonable default size
        const width = 800
        const height = 800
        
        // Extract colors
        const colors = await extractColors(
            { data: Array.from(data), width, height },
            {
                pixels: 10000,
                distance: 0.4,
                colorValidator: (r: number, g: number, b: number, a: number) => a > 200
            }
        )
        
        // Return the second color or a fallback gradient
        return colors.length > 1 
            ? `linear-gradient(to bottom, ${colors[1].hex} 0%, transparent 100%)`
            : 'linear-gradient(to bottom, #1a1a1a 0%, transparent 100%)'
    } catch (error) {
        console.error('Error extracting colors:', error)
        return 'linear-gradient(to bottom, #1a1a1a 0%, transparent 100%)'
    }
}
