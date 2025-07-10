import 'server-only'

import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { config } from '@/configs/config'

/**
 * Generates a signed S3 download URL for an image
 * @param imageId - The S3 key or image identifier
 * @param expiresIn - Expiry time in seconds (default: 1 hour)
 * @returns Promise<string> - The signed download URL
 */
export async function generateSignedDownloadUrl(
  imageId: string,
  expiresIn: number = 3600
): Promise<string> {
  const s3Client = new S3Client({
    region: config.aws.region
  })

  const command = new GetObjectCommand({
    Bucket: config.aws.bucketName,
    Key: imageId
  })

  return getSignedUrl(s3Client, command, { expiresIn })
}