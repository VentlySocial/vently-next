"use server"

import { config } from "@/configs/config"
import { redirect } from "next/navigation"
import { login } from "@/lib/auth"

export async function devLogin(formData: FormData) {

    "use server"
    console.log("formData", formData)

    if (config.debug.bypassAuth) {

        await login('+16505564141')

    } else {
        redirect("/dev/events")
    }
}