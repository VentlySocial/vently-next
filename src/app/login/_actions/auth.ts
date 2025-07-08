'use server'

import { config } from "@/configs/config";
import { login } from "@/lib/auth";
import { sendVerificationCode, verifyCode } from "@/infrastructure/twilio/twilio-verify";
import { SendCodeResponse, VerifyCodeResponse } from "../_types/validate-form";
import { createSession } from "@/lib/session";
import { normalizePhoneNumber } from "@/lib/phoneNumber";

export async function SendVerificationCode(phoneNumber: string) : Promise<SendCodeResponse> {

    if (config.debug.bypassAuth) {
        return { success: true, phoneNumber: phoneNumber };
    }

    if (!phoneNumber) {
        return { success: false, errors: { phoneNumber: ['Phone number is required'] } };
    }

    if (config.debug.bypassAuth && phoneNumber === '+16505564141') {
        return { success: true, phoneNumber: phoneNumber };
    }

    const response = await sendVerificationCode(phoneNumber as string);
    if (response) {
        return { success: true, phoneNumber: phoneNumber };
    } else {
        return { success: false, phoneNumber: phoneNumber };
    }
}

export async function VerifyCode(phoneNumber: string, code: string) : Promise<VerifyCodeResponse> {


    if (config.debug.bypassAuth && phoneNumber === '+16505564141') {
        const user = await login(phoneNumber);
        if (user) {
            return { success: true, phoneNumber: phoneNumber, code: code };
        } else {
            return { success: false, phoneNumber: phoneNumber, code: code };
        }
    } else {
        const response =  config.debug.bypassAuth ? true : await verifyCode(normalizePhoneNumber(phoneNumber), code);
        if (response) {
            const session = await login(phoneNumber);
            if (session) {
                await createSession(session)
                return { success: true, phoneNumber: phoneNumber, code: code };
            } else {
                return { success: false, phoneNumber: phoneNumber, code: code };
            }
        } else {
            return { success: false, phoneNumber: phoneNumber, code: code };
        }
    }
}