import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { GenerateSignedUploadRequestParams } from '@/lib/images';
import { generateSignedUploadRequest } from '@/infrastructure/aws/image-upload';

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
        console.error('Error generating signed URL:', error);
        return MobileErrors.internalServerError();
    }
}

