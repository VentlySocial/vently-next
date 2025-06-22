import 'server-only'

import { userService } from "@/dal/services/user-service"
import { createSession, SessionPayload } from "./session"
import { redirect } from "next/navigation"

export async function login(phoneNumber: string, organizationId?: string): Promise<SessionPayload | null> {

    const user = await userService.getUserByPhoneNumber(phoneNumber)
    if (!user || !user.organizations || user.organizations.length === 0) {
        return null
    }

    if (!organizationId) {
        organizationId = user.organizations[0].organization_id
    }

    const currentOrganization = user.organizations.find(o => o.organization_id === organizationId)

    const sessionPayload: SessionPayload = {
        phoneNumber: phoneNumber,
        userId: user.id,
        organizations: user.organizations,
        currentOrganization: currentOrganization || null
    }

    console.log('sessionPayload', sessionPayload)

    await createSession(sessionPayload)

    redirect('/dashboard')

    return sessionPayload
}