"use server"

import { createMockData } from "@/infrastructure/mongodb/mock-data/mock-data"
import { redirect } from "next/navigation"
import { getSessionPayloadForPhoneNumber } from "@/lib/auth"
import { getSession, updateSessionWithPayload } from "@/lib/session"

export async function createMockDataAction() {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin) {
        throw new Error('User does not have access to this action');
    }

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