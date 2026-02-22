import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { postsService } from '@/dal/services/mobile/posts-service';
import { getPostResponse } from '@/dal/dto/mobile-api/responses/post.response';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { id } = await params;
        if (!id) {
            return MobileErrors.badRequest('Post ID is required');
        }

        const updatedPost = await postsService.reportPost(id);
        const postResponse = await getPostResponse(updatedPost);

        return NextResponse.json(postResponse);

    } catch (error) {
        logger.api.error('Error reporting post', { action: 'mobile-posts-report' }, { error: error instanceof Error ? error.message : String(error) });
        return MobileErrors.internalServerError();
    }
}
