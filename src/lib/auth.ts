import 'server-only'

import { userService } from "@/dal/services/user-service"
import { organizationService } from "@/dal/services/organization-service"
import { SessionPayload } from "./session"
import { normalizePhoneNumber } from './phoneNumber'
import { updateSessionWithPayload } from './session'
import { UserStatus } from '@/dal/dto/user.dto'

export async function doesUserExist(phoneNumber: string): Promise<boolean> {
    const user = await userService.getUserByPhoneNumber(normalizePhoneNumber(phoneNumber))
    return user !== null
}

export async function createUser(phoneNumber: string): Promise<boolean> {
    const user = await userService.createUser({
        phone_number: normalizePhoneNumber(phoneNumber),
        first_name: 'New',
        last_name: 'User',
        organizations: [],
        date_created: new Date(),
        status: UserStatus.ACTIVE
    })
    return user !== null
}


export async function getSessionPayloadForPhoneNumber(phoneNumber: string, organizationId?: string): Promise<SessionPayload | null> {

    const sessionPayload: SessionPayload = {
        phoneNumber: phoneNumber,
        isVentlyAdmin: false,
        userId: '',
        hostOrganizations: [],
        currentHostOrganizationId: undefined
    }

    const user = await userService.getUserByPhoneNumber(normalizePhoneNumber(phoneNumber))
    if (user) {
        sessionPayload.userId = user.id!
        if (user.organizations && user.organizations.length > 0) {
            sessionPayload.hostOrganizations = user.organizations

            if (organizationId) {
                if (sessionPayload.hostOrganizations.find(o => o.organization_id === organizationId)) {
                    sessionPayload.currentHostOrganizationId = organizationId
                } else {
                    return null
                }
            } else {
                sessionPayload.currentHostOrganizationId = user.organizations[0].organization_id
            }
        
            const organization = await organizationService.getVentlyOrganization()
            if (organization) {
                sessionPayload.isVentlyAdmin = user?.organizations?.find(o => o.organization_id === organization.id && (o.role === 'admin' || o.role === 'owner')) !== undefined
            }
        } else {
            sessionPayload.hostOrganizations = []
            sessionPayload.currentHostOrganizationId = undefined
            sessionPayload.isVentlyAdmin = false
        }
    }

    console.log('sessionPayload', sessionPayload)

    await updateSessionWithPayload(sessionPayload)

    return sessionPayload
}