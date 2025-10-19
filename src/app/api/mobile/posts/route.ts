import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { postsService } from '@/dal/services/mobile/posts-service';
import { MobilePostDTO } from '@/dal/dto/mobile-post.dto';
import { getPostResponse } from '@/dal/dto/mobile-api/responses/post.response';
import { NewPostRequest } from '@/dal/dto/mobile-api/requests/new-post.request';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const sort = searchParams.get('sort') || 'recent'; // 'recent' or 'popular'
        const cityId = searchParams.get('city_id');
        const creatorId = searchParams.get('creator_id');

        // Validate pagination parameters
        if (page < 1 || limit < 1 || limit > 100) {
            return MobileErrors.badRequest('Invalid pagination parameters');
        }

        let result;

        if (creatorId) {
            // Get posts by specific creator
            const posts = await postsService.getPostsByCreatorId(creatorId);
            const postsResponse = await Promise.all(posts.map(async (post) => {
                return await getPostResponse(post);
            }));
            result = {
                data: postsResponse,
                pagination: {
                    total: posts.length,
                    page: 1,
                    limit: posts.length,
                    pages: 1
                }
            };
        } else if (cityId) {
            // Get posts by city
            const posts = await postsService.getPostsByCityId(cityId);
            const postsResponse = await Promise.all(posts.map(async (post) => {
                return await getPostResponse(post);
            }));
            result = {
                data: postsResponse,
                pagination: {
                    total: posts.length,
                    page: 1,
                    limit: posts.length,
                    pages: 1
                }
            };
        } else if (sort === 'popular') {
            // Get popular posts
            const postsResult = await postsService.getPopularPosts(page, limit);
            const postsResponse = await Promise.all(postsResult.data.map(async (post) => {
                return await getPostResponse(post);
            }));
            result = {
                data: postsResponse,
                pagination: postsResult.pagination
            };
        } else {
            // Get recent posts (default)
            const postsResult = await postsService.getRecentPosts(page, limit);
            const postsResponse = await Promise.all(postsResult.data.map(async (post) => {
                return await getPostResponse(post);
            }));
            result = {
                data: postsResponse,
                pagination: postsResult.pagination
            };
        }

        return NextResponse.json({
            posts: result.data,
            pagination: result.pagination
        });

    } catch (error) {
        console.error('Error getting posts:', error);
        return MobileErrors.internalServerError();
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const newPostRequest = await request.json() as NewPostRequest;
        
        // Validate required fields
        if (!newPostRequest.text || newPostRequest.text.trim().length === 0) {
            return MobileErrors.badRequest('Post text is required');
        }

        if (newPostRequest.text.length > 1000) {
            return MobileErrors.badRequest('Post text cannot exceed 1000 characters');
        }

        const postData: MobilePostDTO = {
            creator_id: session.userId,
            text: newPostRequest.text.trim(),
            city_id: newPostRequest.city_id || undefined,
            image_id: newPostRequest.image_id || undefined,
            location: newPostRequest.location || undefined,
            upvotes: 0,
            deleted: false,
            reports: 0,
            _comments: []
        };

        const createdPost = await postsService.createPost(postData);
        const postResponse = await getPostResponse(createdPost);

        return NextResponse.json(postResponse, { status: 201 });

    } catch (error) {
        console.error('Error creating post:', error);
        return MobileErrors.internalServerError();
    }
}
