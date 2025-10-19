import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { postsService } from '@/dal/services/mobile/posts-service';
import { getPostResponse } from '@/dal/dto/mobile-api/responses/post.response';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return MobileErrors.badRequest('Post ID is required');
        }

        const post = await postsService.getPostById(id);
        if (!post) {
            return MobileErrors.notFound('Post not found');
        }

        // Check if post is deleted
        if (post.deleted) {
            return MobileErrors.notFound('Post not found');
        }

        const postResponse = await getPostResponse(post);
        return NextResponse.json(postResponse);

    } catch (error) {
        console.error('Error getting post:', error);
        return MobileErrors.internalServerError();
    }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { id } = await params;
        if (!id) {
            return MobileErrors.badRequest('Post ID is required');
        }

        const body = await request.json();
        
        // Validate required fields
        if (!body.text || body.text.trim().length === 0) {
            return MobileErrors.badRequest('Post text is required');
        }

        if (body.text.length > 1000) {
            return MobileErrors.badRequest('Post text cannot exceed 1000 characters');
        }

        const postData: Partial<typeof body> = {
            id,
            text: body.text.trim(),
            city_id: body.city_id || undefined,
            image_id: body.image_id || undefined,
            location: body.location || undefined,
        };

        const updatedPost = await postsService.updatePost(postData, session.userId);
        const postResponse = await getPostResponse(updatedPost);

        return NextResponse.json(postResponse);

    } catch (error) {
        console.error('Error updating post:', error);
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

        await postsService.deletePost(id, session.userId);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Error deleting post:', error);
        return MobileErrors.internalServerError();
    }
}
