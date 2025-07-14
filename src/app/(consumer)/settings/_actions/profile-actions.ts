"use server"

import { revalidatePath } from "next/cache";
import { UserService } from "@/dal/services/user-service";

export async function UpdateProfile(id: string, firstName: string, lastName?: string, instagram?: string, profilePhotoId?: string): Promise<void> {
    const userService = new UserService();
    await userService.updateUser(id, { first_name: firstName, last_name: lastName ?? undefined, instagram: instagram ?? undefined, profile_photo_id: profilePhotoId ?? undefined });
    revalidatePath('/consumer/settings');
}