import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { postsService } from '@/dal/services/mobile/posts-service';
import { getPostResponse } from '@/dal/dto/mobile-api/responses/post.response';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string; commentId?: string }> }) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { id, commentId } = await params;
        if (!id) {
            return MobileErrors.badRequest('Post ID is required');
        }
        if (!commentId) {
            return MobileErrors.badRequest('Comment ID is required');
        }

        const updatedPost = await postsService.deleteComment(id, commentId, session.userId);
        const postResponse = await getPostResponse(updatedPost);

        return NextResponse.json(postResponse);

    } catch (error) {
        console.error('Error deleting comment:', error);
        return MobileErrors.internalServerError();
    }
}
