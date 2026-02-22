import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { GenerateSignedUploadRequestParams } from '@/lib/images';
import { generateSignedUploadRequest } from '@/infrastructure/aws/image-upload';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as GenerateSignedUploadRequestParams;
        
        const signedUploadRequest = await generateSignedUploadRequest({
            fileName: body.fileName,
            contentType: body.contentType,
            fileSize: body.fileSize
        });
        
        return NextResponse.json(signedUploadRequest);
    } catch (error) {
        logger.api.error('Error generating signed URL', { action: 'mobile-photos-upload-url' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

