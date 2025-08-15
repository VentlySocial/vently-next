"use server"

import { revalidatePath } from "next/cache";
import { userService } from "@/dal/services/user-service";
import { getSession } from "@/lib/session/web-session";
import { downloadAndUploadInstagramProfilePhoto } from "@/infrastructure/ig/instagram-extract";
import { attendeeService } from "@/dal/services/attendee-service";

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
        const instagramProfilePhotoUrl = await downloadAndUploadInstagramProfilePhoto(instagram)
        if (instagramProfilePhotoUrl) {
            profilePhotoId = instagramProfilePhotoUrl
        }
    }

    await userService.updateUser(id, { first_name: firstName, last_name: lastName ?? undefined, instagram: instagram ?? undefined, profile_photo_id: profilePhotoId ?? undefined });
    revalidatePath('/consumer/settings');
}

export async function UpdateSmsOptIn(organizationId: string, smsOptIn: boolean): Promise<void> {
    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    const attendee = await attendeeService.getAttendeeForOrganization(session.userId, organizationId);
    if (!attendee) {
        throw new Error('Attendee not found');
    }

    await attendeeService.updateAttendee(attendee.attendee!.id!, { sms_opt_in: smsOptIn });
    revalidatePath('/consumer/settings');
}