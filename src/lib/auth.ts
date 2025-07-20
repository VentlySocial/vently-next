import 'server-only'

import { userService } from "@/dal/services/user-service"
import { organizationService } from "@/dal/services/organization-service"
import { SessionPayload } from "./session"
import { normalizePhoneNumber } from './phoneNumber'
import { updateSessionWithPayload } from './session'
import { OrganizationRole, UserStatus } from '@/dal/dto/user.dto'
import { TZDate } from './tz-date'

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
        date_created: TZDate.now().toDate(),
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

            const organization = await organizationService.getVentlyOrganization()
            if (organization) {
                sessionPayload.isVentlyAdmin = user?.organizations?.find(o => o.organization_id === organization.id && (o.role === 'admin' || o.role === 'owner')) !== undefined
            }

            if (organizationId) {
                if (sessionPayload.hostOrganizations.find(o => o.organization_id === organizationId)) {
                    sessionPayload.currentHostOrganizationId = organizationId
                } else {
                    if (sessionPayload.isVentlyAdmin) {
                        sessionPayload.currentHostOrganizationId = organizationId
                        sessionPayload.hostOrganizations.push({
                            organization_id: organizationId,
                            role: OrganizationRole.OWNER
                        })
                    } else {
                        return null
                    }
                }
            } else {
                sessionPayload.currentHostOrganizationId = user.organizations[0].organization_id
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