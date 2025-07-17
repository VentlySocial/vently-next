"use server"

import { revalidatePath } from "next/cache";
import { userService } from "@/dal/services/user-service";
import { getSession } from "@/lib/session";
import { downloadAndUploadInstagramProfilePhoto } from "@/infrastructure/ig/instagram-extract";

export async function UpdateProfile(id: string, firstName: string, lastName?: string, instagram?: string, profilePhotoId?: string): Promise<void> {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    const user = await userService.getUserById(id);
    if (!user) {
        throw new Error('User not found');
    }

    if (session.userId !== user.id) {
        throw new Error('User does not have access to this profile');
    }
    
    if (instagram && !profilePhotoId) {
        console.log("downloading instagram profile photo", instagram)
        const instagramProfilePhotoUrl = await downloadAndUploadInstagramProfilePhoto(instagram)
        console.log("instagram profile photo url", instagramProfilePhotoUrl)
        if (instagramProfilePhotoUrl) {
            profilePhotoId = instagramProfilePhotoUrl
        }
    }

    await userService.updateUser(id, { first_name: firstName, last_name: lastName ?? undefined, instagram: instagram ?? undefined, profile_photo_id: profilePhotoId ?? undefined });
    revalidatePath('/consumer/settings');
}