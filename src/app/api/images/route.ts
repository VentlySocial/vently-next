import { NextRequest, NextResponse } from 'next/server'
import { generateSignedUploadRequest, isValidImageType, isValidFileSize } from '@/infrastructure/aws/image-upload'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const { fileName, contentType, fileSize } = await request.json()

    // Validate file type
    if (!isValidImageType(contentType)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (10MB limit)
    if (!isValidFileSize(fileSize)) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Generate signed upload URL
    const uploadData = await generateSignedUploadRequest({
      fileName,
      contentType,
      fileSize
    })

    return NextResponse.json(uploadData)
  } catch (error) {
    logger.api.error('Error generating upload URL', { action: 'images-upload-url' }, {
      error: error instanceof Error ? error.message : String(error),
    })
    return NextResponse.json(
      { error: 'Failed to generate upload URL' },
      { status: 500 }
    )
  }
}
