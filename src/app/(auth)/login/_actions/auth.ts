'use server'

import { config } from "@/configs/config";
import { getSessionPayloadForPhoneNumber, doesUserExist } from "@/lib/auth";
import { sendVerificationCode, verifyCode } from "@/infrastructure/twilio/twilio-verify";
import { SendCodeResponse, UpdateUserResponse, VerifyCodeResponse } from "../_types/validate-form";
import { getSession, getTemporarySession, resolveTemporarySession, updateSessionWithPayload, } from "@/lib/session";
import { normalizePhoneNumber } from "@/lib/phoneNumber";
import { OrganizationService } from "@/dal/services/organization-service";
import { userService } from "@/dal/services/user-service";
import { CreateOrganizationResponse } from "../_types/validate-form";
import { OrganizationStatus } from "@/dal/dto/organization.dto";
import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import { OrganizationRole, UserStatus } from "@/dal/dto/user.dto";
import { resyncSession } from "@/lib/session";
import { downloadAndUploadInstagramProfilePhoto } from "@/infrastructure/ig/instagram-extract";

export async function SendVerificationCode(phoneNumber: string): Promise<SendCodeResponse> {

    if (!phoneNumber) {
        return { success: false };
    }


    if (config.debug.bypassAuth) {
        return { success: true };
    }

    const response = await sendVerificationCode(phoneNumber as string);
    if (response) {
        return { success: true };
    } else {
        return { success: false };
    }
}

export async function VerifyCode(phoneNumber: string, code: string): Promise<VerifyCodeResponse> {



    console.log("BYPASS AUTH: ", config.debug.bypassAuth)
    const response = config.debug.bypassAuth ? true : await verifyCode(normalizePhoneNumber(phoneNumber), code);
    if (response) {

        const userExists = await doesUserExist(phoneNumber);

        if (userExists) {
            const payload = await getSessionPayloadForPhoneNumber(phoneNumber);
            if (payload) {
                await updateSessionWithPayload(payload)
                return { success: true, isNewUser: false, isHost: payload.currentHostOrganizationId !== undefined };
            }
        } else {
            return { success: true, isNewUser: true, isHost: false, temporarySessionPayload: await getTemporarySession(phoneNumber) };
        }
    }

    return { success: false, isNewUser: false, isHost: false };
}

export async function CheckUsernameAvailability(username: string): Promise<boolean> {
    const organizationService = new OrganizationService();
    return await organizationService.checkUsernameAvailability(username);
}

export async function UpdateUser(firstName: string, lastName: string, instagram: string, temporarySession: string): Promise<UpdateUserResponse> {
    const phoneNumber = await resolveTemporarySession(temporarySession)
    if (phoneNumber) {


        let photoUrl = undefined;

        if (instagram) {
            const instagramProfilePhotoUrl = await downloadAndUploadInstagramProfilePhoto(instagram)
            if (instagramProfilePhotoUrl) {
                photoUrl = instagramProfilePhotoUrl
            }
        }

        const user = await userService.createUser({
            phone_number: phoneNumber,
            first_name: firstName,
            last_name: lastName,
            instagram: instagram,
            profile_photo_id: photoUrl,
            status: UserStatus.ACTIVE,
            date_created: new Date(),
        })
        if (user) {
            const payload = await getSessionPayloadForPhoneNumber(phoneNumber);
            if (payload) {
                await updateSessionWithPayload(payload)
                return { success: true, isHost: payload.currentHostOrganizationId !== undefined };
            }
        }
    }
    return { success: false, isHost: false };
}

export async function CreateOrganization(name: string, username: string, bio: string, location?: PhysicalLocation, logoUrl?: string, coverImageId?: string): Promise<CreateOrganizationResponse> {


    const session = await getSession()
    if (!session) {
        return { success: false };
    }
    const userId = session.userId
    if (!userId) {
        return { success: false };
    }

    const organizationService = new OrganizationService();
    const organization = await organizationService.createOrganization({
        name,
        username,
        primary_location: location,
        bio,
        logo_url: logoUrl,
        cover_image_id: coverImageId,
        created_by_id: userId,
        date_created: new Date(),
        status: OrganizationStatus.ACTIVE
    });

    await userService.addOrganization(userId, organization.id!, OrganizationRole.OWNER);

    await resyncSession(organization.id);

    return { success: organization !== null };
}