import 'server-only'

import { userService } from "@/dal/services/user-service"
import { organizationService } from "@/dal/services/organization-service"
import { createSession, SessionPayload } from "./session"
import { normalizePhoneNumber } from './phoneNumber'

export async function login(phoneNumber: string, organizationId?: string): Promise<SessionPayload | null> {

    const user = await userService.getUserByPhoneNumber(normalizePhoneNumber(phoneNumber))
    if (!user || !user.organizations || user.organizations.length === 0) {
        return null
    }

    if (!organizationId) {
        organizationId = user.organizations[0].organization_id
    }

    const currentOrganization = user.organizations.find(o => o.organization_id === organizationId)


    let isVentlyAdmin = false
    const organization = await organizationService.getVentlyOrganization()
    if (organization) {
        isVentlyAdmin = user.organizations.find(o => o.organization_id === organization.id && (o.role === 'admin' || o.role === 'owner')) !== undefined
    }

    const sessionPayload: SessionPayload = {
        phoneNumber: phoneNumber,
        userId: user.id!,
        organizations: user.organizations,
        currentOrganization: currentOrganization || null,
        isVentlyAdmin: isVentlyAdmin
    }

    console.log('sessionPayload', sessionPayload)

    await createSession(sessionPayload)

    return sessionPayload
}