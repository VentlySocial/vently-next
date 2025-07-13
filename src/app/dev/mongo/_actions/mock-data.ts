"use server"

import { createMockData } from "@/infrastructure/mongodb/mock-data/mock-data"
import { redirect } from "next/navigation"
import { getSessionPayloadForPhoneNumber } from "@/lib/auth"
import { updateSessionWithPayload } from "@/lib/session"

export async function createMockDataAction() {

    "use server"

    if (process.env.NODE_ENV !== 'development') {
        return
    }

    await createMockData()

    const payload = await getSessionPayloadForPhoneNumber('+16505564141')
    if (payload) {
        await updateSessionWithPayload(payload)
    }

    redirect('/events')
}