import 'server-only'

import { PostDocument, MobilePostDocumentToDTO, MobilePostDTOToDocument, MobilePostModel } from '@/infrastructure/mongodb/models/mobile/post';
import { BaseService, ServiceError, NotFoundError } from '@/dal/services/base-service';
import { MobilePostDTO } from '../../dto/mobile-post.dto';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class PostsService extends BaseService<MobilePostDTO, PostDocument, typeof MobilePostDocumentToDTO, typeof MobilePostDTOToDocument> {

    constructor() {
        super(MobilePostModel, MobilePostDocumentToDTO, MobilePostDTOToDocument);
    }

    /**
     * Create a new post
     * @param postData - The post data to create
     * @returns The created post
     */
    async createPost(postData: MobilePostDTO): Promise<MobilePostDTO> {
        try {
            return await this.create(postData);
        } catch (error) {
            console.error('Failed to create post', error);
            throw new ServiceError('Failed to create post');
        }
    }

    /**
     * Get a post by its ID
     * @param postId - The ID of the post to retrieve
     * @returns The post if found, null otherwise
     */
    async getPostById(postId: string): Promise<MobilePostDTO | null> {
        try {
            return await this.findById(postId);
        } catch (error) {
            console.error('Failed to get post by ID', error);
            throw new ServiceError('Failed to get post by ID');
        }
    }

    /**
     * Get posts by creator ID
     * @param creatorId - The ID of the creator
     * @returns Array of posts created by the user
     */
    async getPostsByCreatorId(creatorId: string): Promise<MobilePostDTO[]> {
        try {
            return await this.find({ creator_id: creatorId, deleted: false });
        } catch (error) {
            console.error('Failed to get posts by creator ID', error);
            throw new ServiceError('Failed to get posts by creator ID');
        }
    }

    /**
     * Get posts by city ID
     * @param cityId - The ID of the city
     * @returns Array of posts in the city
     */
    async getPostsByCityId(cityId: string): Promise<MobilePostDTO[]> {
        try {
            return await this.find({ city_id: cityId, deleted: false });
        } catch (error) {
            console.error('Failed to get posts by city ID', error);
            throw new ServiceError('Failed to get posts by city ID');
        }
    }

    /**
     * Get recent posts with pagination
     * @param page - The page number (1-based)
     * @param limit - The number of posts per page
     * @returns Object containing posts and pagination metadata
     */
    async getRecentPosts(page: number = 1, limit: number = 20): Promise<{
        data: MobilePostDTO[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        }
    }> {
        try {
            // Sort by most recent first (descending order)
            return await this.findPaginated(
                { deleted: false },
                page,
                limit,
                { created_at: -1 }
            );
        } catch (error) {
            console.error('Failed to get recent posts', error);
            throw new ServiceError('Failed to get recent posts');
        }
    }

    /**
     * Get popular posts (sorted by upvotes)
     * @param page - The page number (1-based)
     * @param limit - The number of posts per page
     * @returns Object containing posts and pagination metadata
     */
    async getPopularPosts(page: number = 1, limit: number = 20): Promise<{
        data: MobilePostDTO[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        }
    }> {
        try {
            return await this.findPaginated(
                { deleted: false },
                page,
                limit,
                { upvotes: -1, created_at: -1 }
            );
        } catch (error) {
            console.error('Failed to get popular posts', error);
            throw new ServiceError('Failed to get popular posts');
        }
    }

    /**
     * Get top posts (sorted by upvotes, then by creation date)
     * @param page - The page number (1-based)
     * @param limit - The number of posts per page
     * @returns Object containing posts and pagination metadata
     */
    async getTopPosts(page: number = 1, limit: number = 20): Promise<{
        data: MobilePostDTO[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        }
    }> {
        try {
            return await this.findPaginated(
                { deleted: false },
                page,
                limit,
                { upvotes: -1, created_at: -1 }
            );
        } catch (error) {
            console.error('Failed to get top posts', error);
            throw new ServiceError('Failed to get top posts');
        }
    }

    /**
     * Get newest posts (sorted by creation date)
     * @param page - The page number (1-based)
     * @param limit - The number of posts per page
     * @returns Object containing posts and pagination metadata
     */
    async getNewestPosts(page: number = 1, limit: number = 20): Promise<{
        data: MobilePostDTO[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        }
    }> {
        try {
            return await this.findPaginated(
                { deleted: false },
                page,
                limit,
                { created_at: -1 }
            );
        } catch (error) {
            console.error('Failed to get newest posts', error);
            throw new ServiceError('Failed to get newest posts');
        }
    }

    /**
     * Update an existing post
     * @param postData - The post data to update
     * @param userId - The ID of the user requesting the update
     * @returns The updated post
     * @throws {ServiceError} If the post is not found, user is not authorized, or update fails
     */
    async updatePost(postData: Partial<MobilePostDTO>, userId: string): Promise<MobilePostDTO> {
        try {
            const existingPost = await this.getPostById(postData.id!);
            if (!existingPost) {
                throw new NotFoundError('Post', postData.id!);
            }

            // Check if user is the creator of the post
            if (existingPost.creator_id !== userId) {
                throw new ServiceError('Unauthorized: Only the post creator can update this post');
            }

            const updatedPost = await this.update(postData.id!, postData);
            if (!updatedPost) {
                throw new NotFoundError('Post', postData.id!);
            }
            return updatedPost;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to update post', error);
            throw new ServiceError('Failed to update post');
        }
    }

    /**
     * Delete a post (soft delete)
     * @param postId - The ID of the post to delete
     * @param userId - The ID of the user requesting the deletion
     */
    async deletePost(postId: string, userId: string): Promise<void> {
        try {
            const post = await this.getPostById(postId);
            if (!post) {
                throw new NotFoundError('Post', postId);
            }

            // Check if user is the creator of the post
            if (post.creator_id !== userId) {
                throw new ServiceError('Unauthorized: Only the post creator can delete this post');
            }

            await this.update(postId, { deleted: true });
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to delete post', error);
            throw new ServiceError('Failed to delete post');
        }
    }

    /**
     * Add an upvote to a post
     * @param postId - The ID of the post
     * @returns The updated post
     */
    async upvotePost(postId: string): Promise<MobilePostDTO> {
        try {
            const post = await this.getPostById(postId);
            if (!post) {
                throw new NotFoundError('Post', postId);
            }

            const updatedPost = await this.model.findByIdAndUpdate(
                toMongooseId(postId),
                { $inc: { upvotes: 1 } },
                { new: true }
            );

            return MobilePostDocumentToDTO(updatedPost!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to upvote post', error);
            throw new ServiceError('Failed to upvote post');
        }
    }

    /**
     * Remove an upvote from a post
     * @param postId - The ID of the post
     * @returns The updated post
     */
    async removeUpvote(postId: string): Promise<MobilePostDTO> {
        try {
            const post = await this.getPostById(postId);
            if (!post) {
                throw new NotFoundError('Post', postId);
            }

            const updatedPost = await this.model.findByIdAndUpdate(
                toMongooseId(postId),
                { $inc: { upvotes: -1 } },
                { new: true }
            );

            return MobilePostDocumentToDTO(updatedPost!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to remove upvote from post', error);
            throw new ServiceError('Failed to remove upvote from post');
        }
    }

    /**
     * Add a comment to a post
     * @param postId - The ID of the parent post
     * @param commentData - The comment data
     * @param userId - The ID of the user adding the comment
     * @returns The updated post with the new comment
     */
    async addComment(postId: string, commentData: MobilePostDTO, userId: string): Promise<MobilePostDTO> {
        try {
            const post = await this.getPostById(postId);
            if (!post) {
                throw new NotFoundError('Post', postId);
            }

            // Ensure the comment creator matches the authenticated user
            if (commentData.creator_id !== userId) {
                throw new ServiceError('Unauthorized: Comment creator must match authenticated user');
            }

            const comment = this.toDocument(commentData);
            const updatedPost = await this.model.findByIdAndUpdate(
                toMongooseId(postId),
                { $push: { comments: comment } },
                { new: true }
            );

            return MobilePostDocumentToDTO(updatedPost!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to add comment to post', error);
            throw new ServiceError('Failed to add comment to post');
        }
    }

    /**
     * Delete a comment from a post
     * @param postId - The ID of the parent post
     * @param commentId - The ID of the comment to delete
     * @param userId - The ID of the user requesting the deletion
     * @returns The updated post
     */
    async deleteComment(postId: string, commentId: string, userId: string): Promise<MobilePostDTO> {
        try {
            const post = await this.getPostById(postId);
            if (!post) {
                throw new NotFoundError('Post', postId);
            }

            // Find the comment and check ownership
            const comment = post._comments?.find(c => c.id === commentId);
            if (!comment) {
                throw new NotFoundError('Comment', commentId);
            }

            if (comment.creator_id !== userId) {
                throw new ServiceError('Unauthorized: Only the comment creator can delete this comment');
            }

            const updatedPost = await this.model.findByIdAndUpdate(
                toMongooseId(postId),
                { $pull: { comments: { _id: toMongooseId(commentId) } } },
                { new: true }
            );

            return MobilePostDocumentToDTO(updatedPost!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to delete comment', error);
            throw new ServiceError('Failed to delete comment');
        }
    }

    /**
     * Report a post
     * @param postId - The ID of the post to report
     * @returns The updated post
     */
    async reportPost(postId: string): Promise<MobilePostDTO> {
        try {
            const post = await this.getPostById(postId);
            if (!post) {
                throw new NotFoundError('Post', postId);
            }

            const updatedPost = await this.model.findByIdAndUpdate(
                toMongooseId(postId),
                { $inc: { reports: 1 } },
                { new: true }
            );

            return MobilePostDocumentToDTO(updatedPost!);
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to report post', error);
            throw new ServiceError('Failed to report post');
        }
    }
}

// Export a singleton instance
export const postsService = new PostsService();
