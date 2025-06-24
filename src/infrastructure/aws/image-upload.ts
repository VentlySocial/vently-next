import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import { config } from '@/configs/config';
import { getImageUrl, ImageSizes } from '@/lib/images';

export interface SignedUploadRequest {
  url: string;
  fields: Record<string, string>;
  imageId: string;
}

interface GenerateSignedUploadRequestParams {
  fileName: string;
  contentType: string;
  fileSize: number;
  maxFileSize?: number; // in bytes
  allowedTypes?: string[];
}

/**
 * Generates a signed S3 upload request for image uploads
 * @param params - Parameters for generating the signed request
 * @returns Promise<SignedUploadRequest> - The signed upload request details
 */
export async function generateSignedUploadRequest(
  params: GenerateSignedUploadRequestParams
): Promise<SignedUploadRequest> {
  const {
    fileName,
    contentType,
    fileSize,
    maxFileSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  } = params;

  // Validate file size
  if (fileSize > maxFileSize) {
    throw new Error(`File size exceeds maximum allowed size of ${maxFileSize / (1024 * 1024)}MB`);
  }

  // Validate content type
  if (!allowedTypes.includes(contentType)) {
    throw new Error(`File type ${contentType} is not allowed. Allowed types: ${allowedTypes.join(', ')}`);
  }

  // Generate unique image ID
  const imageId = uuidv4();
  const fileExtension = fileName.split('.').pop() || 'jpg';
  const s3Key = `images/${imageId}.${fileExtension}`;

  // Initialize S3 client
  const s3Client = new S3Client({
    region: config.aws.region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
    }
  });

  // Create the command for uploading
  const command = new PutObjectCommand({
    Bucket: config.aws.bucketName,
    Key: s3Key,
    ContentType: contentType,
    Metadata: {
      originalFileName: fileName,
      uploadedAt: new Date().toISOString()
    }
  });

  // Generate signed URL
  const signedUrl = await getSignedUrl(s3Client, command, {
    expiresIn: 3600 // 1 hour
  });

  return {
    url: signedUrl,
    fields: {
      'Content-Type': contentType,
      'x-amz-meta-original-filename': fileName,
      'x-amz-meta-uploaded-at': new Date().toISOString()
    },
    imageId
  };
}

/**
 * Gets the public URL for an uploaded image
 * @param imageId - The unique identifier for the image
 * @param fileExtension - The file extension (optional, defaults to jpg)
 * @returns The public URL for the image
 */
export function getImagePublicUrl(imageId: string, size: ImageSizes): string {
  return getImageUrl(imageId, size);
}

/**
 * Validates if a file is an acceptable image type
 * @param contentType - The MIME type of the file
 * @returns boolean - Whether the file type is acceptable
 */
export function isValidImageType(contentType: string): boolean {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  return allowedTypes.includes(contentType);
}

/**
 * Validates file size against maximum allowed size
 * @param fileSize - The size of the file in bytes
 * @param maxFileSize - The maximum allowed file size in bytes (default: 10MB)
 * @returns boolean - Whether the file size is acceptable
 */
export function isValidFileSize(fileSize: number, maxFileSize: number = 10 * 1024 * 1024): boolean {
  return fileSize <= maxFileSize;
}
