import { MobilePostDTO } from "@/dal/dto/mobile-post.dto";
import { userService } from "@/dal/services/user-service";
import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { calculateDecayedUpvotes } from "@/lib/utils";

export interface PostResponse {
    id: string;
    creator_id: string;
    creator_name: string;
    creator_photo_id?: string;
    text: string;
    city_id?: string;
    image_id?: string;
    location?: PhysicalLocation;
    upvotes: number;
    comments: PostResponse[];
    created_at: Date;
}

export async function getPostResponse(post: MobilePostDTO): Promise<PostResponse> {
    const creator = await userService.getNameAndPhotoForUser(post.creator_id);
    const comments = await Promise.all(post._comments?.map(async comment => {
        return getPostResponse(comment);
    }) || []);
    
    // Calculate decayed upvotes based on post creation time
    const decayedUpvotes = post.created_at 
        ? calculateDecayedUpvotes(post.upvotes, post.created_at)
        : post.upvotes;
    
    return {
        id: post.id!,
        creator_id: post.creator_id,
        text: post.text,
        city_id: post.city_id,
        image_id: post.image_id,
        location: post.location,
        upvotes: decayedUpvotes,
        creator_name: creator?.name,
        creator_photo_id: creator?.photo,
        comments: comments,
        created_at: post.created_at!,
    }
}