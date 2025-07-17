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

export const getUploadUrl = async (fileName: string, contentType: string, fileSize: number) => {
    const response = await fetch('/api/images', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName, contentType, fileSize }),
    })

    if (!response.ok) {
      throw new Error('Failed to get upload URL')
    }

    return response.json()
  }

export  const uploadToS3 = async (file: File, uploadData: SignedUploadRequest) => {

    console.log('uploadData', uploadData)

    const response = await fetch(uploadData.url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    })

    if (!response.ok) {
      throw new Error('Failed to upload to S3')
    }

    return uploadData.imageId
  }