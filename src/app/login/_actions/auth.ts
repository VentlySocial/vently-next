'use server'

import { sendVerificationCode, verifyCode } from "@/infrastructure/twilio/twilio-verify";
import { config } from "@/configs/config";
import { login } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { FormState } from "../_types/form-state";

export async function SendVerificationCode(state: FormState, formData: FormData) : Promise<FormState> {

    if (config.debug.bypassAuth) {
        return { success: true };
    }

    const phoneNumber = formData.get('phoneNumber');
    if (!phoneNumber) {
        return { errors: { phoneNumber: ['Phone number is required'] } };
    }
    const response = await sendVerificationCode(phoneNumber as string);
    if (response) {
        return { success: true };
    } else {
        return { success: false };
    }
}

export async function VerifyCode(state: FormState, formData: FormData) : Promise<FormState> {
    const phoneNumber = formData.get('phoneNumber');
    if (!phoneNumber) {
        return { errors: { phoneNumber: ['Phone number is required'] } };
    }
    const code = formData.get('code');
    if (!code) {
        return { errors: { code: ['Code is required'] } };
    }



    const response =  config.debug.bypassAuth ? true : await verifyCode(phoneNumber as string, code as string);
    if (response) {
        const user = await login(phoneNumber as string);
        if (user) {
            await createSession({ 
                phoneNumber: user.phoneNumber,
                userId: user.id,
                roles: user.roles,
                communityId: user.communityId
            });
            redirect('/dashboard');
        } else {
            return { success: false };
        }
    } else {
        return { success: false };
    }
}