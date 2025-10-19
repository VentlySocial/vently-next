import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { postsService } from '@/dal/services/mobile/posts-service';
import { MobilePostDTO } from '@/dal/dto/mobile-post.dto';
import { getPostResponse } from '@/dal/dto/mobile-api/responses/post.response';
import { NewPostRequest } from '@/dal/dto/mobile-api/requests/new-post.request';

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

        const newCommentRequest = await request.json() as NewPostRequest;
        
        // Validate required fields
        if (!newCommentRequest.text || newCommentRequest.text.trim().length === 0) {
            return MobileErrors.badRequest('Comment text is required');
        }

        if (newCommentRequest.text.length > 500) {
            return MobileErrors.badRequest('Comment text cannot exceed 500 characters');
        }

        const commentData: MobilePostDTO = {
            creator_id: session.userId,
            text: newCommentRequest.text.trim(),
            city_id: undefined, // Comments don't have city_id
            image_id: undefined, // Comments don't have image_id
            location: undefined, // Comments don't have location
            upvotes: 0,
            deleted: false,
            reports: 0,
            _comments: []
        };

        const updatedPost = await postsService.addComment(id, commentData, session.userId);
        const postResponse = await getPostResponse(updatedPost);

        return NextResponse.json(postResponse, { status: 201 });

    } catch (error) {
        console.error('Error adding comment:', error);
        return MobileErrors.internalServerError();
    }
}
