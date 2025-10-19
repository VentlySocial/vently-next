import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { postsService } from '@/dal/services/mobile/posts-service';
import { getPostResponse } from '@/dal/dto/mobile-api/responses/post.response';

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

        const updatedPost = await postsService.upvotePost(id);
        const postResponse = await getPostResponse(updatedPost);

        return NextResponse.json(postResponse);

    } catch (error) {
        console.error('Error upvoting post:', error);
        return MobileErrors.internalServerError();
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { id } = await params;
        if (!id) {
            return MobileErrors.badRequest('Post ID is required');
        }

        const updatedPost = await postsService.removeUpvote(id);
        const postResponse = await getPostResponse(updatedPost);

        return NextResponse.json(postResponse);

    } catch (error) {
        console.error('Error removing upvote:', error);
        return MobileErrors.internalServerError();
    }
}
