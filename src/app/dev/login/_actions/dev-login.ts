"use server"

import { userService } from "@/dal/services/user-service"
import { createSession, SessionPayload } from "@/lib/session"
import { config } from "@/configs/config"
import { redirect } from "next/navigation"

export async function devLogin(formData: FormData) {

    "use server"

    console.log(formData)
    if (config.debug.bypassAuth) {

        const user = await userService.getUserByPhoneNumber('+16505564141')
        if (!user) {
            return {
                error: "User not found"
            }
        }

        const session_payload: SessionPayload = {
            phoneNumber: user.phone_number,
            userId: user._id ?? "",
            roles: ["admin"],
            organizations: user.organizations ?? []
        }

        await createSession(session_payload)
        redirect("/dashboard")
    } else {
        redirect("/")
    }
}