"use server"

import { revalidatePath } from "next/cache";
import { UserService } from "@/dal/services/user-service";
import { downloadAndUploadInstagramProfilePhoto } from "@/infrastructure/ig/instagram-extract";

export async function UpdateProfile(id: string, firstName: string, lastName?: string, instagram?: string, profilePhotoId?: string): Promise<void> {

    if (instagram && !profilePhotoId) {
        console.log("downloading instagram profile photo", instagram)
        const instagramProfilePhotoUrl = await downloadAndUploadInstagramProfilePhoto(instagram)
        console.log("instagram profile photo url", instagramProfilePhotoUrl)
        if (instagramProfilePhotoUrl) {
            profilePhotoId = instagramProfilePhotoUrl
        }
    }

    const userService = new UserService();
    await userService.updateUser(id, { first_name: firstName, last_name: lastName ?? undefined, instagram: instagram ?? undefined, profile_photo_id: profilePhotoId ?? undefined });
    revalidatePath('/consumer/settings');
}