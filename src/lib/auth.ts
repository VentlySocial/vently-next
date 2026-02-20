import 'server-only'

import { userService } from "@/dal/services/user-service"
import { organizationService } from "@/dal/services/organization-service"
import { normalizePhoneNumber } from './phoneNumber'
import { OrganizationRole, ProfileVisibility, UserStatus } from '@/dal/dto/user.dto'
import { SessionPayload } from '@/lib/session/common'
import { logger, redactPhone } from './logger'


export async function doesUserExist(phoneNumber: string): Promise<boolean> {
    const normalized = normalizePhoneNumber(phoneNumber)
    const user = await userService.getUserByPhoneNumber(normalized)
    const exists = user !== null
    logger.auth.debug('User existence check', { action: 'doesUserExist' }, {
        phoneRedacted: redactPhone(phoneNumber),
        exists,
        userId: user?.id,
    })
    return exists
}

export async function createUser(phoneNumber: string): Promise<boolean> {
    const normalized = normalizePhoneNumber(phoneNumber)
    const user = await userService.createUser({
        phone_number: normalized,
        first_name: 'New',
        last_name: 'User',
        organizations: [],
        date_created: new Date(),
        status: UserStatus.ACTIVE,
        profile_visibility: ProfileVisibility.PRIVATE,
        has_logged_in: true,
        notify_of_nearby_plans: true
    })
    const ok = user !== null
    logger.auth.info('Create user result', { action: 'createUser' }, {
        phoneRedacted: redactPhone(phoneNumber),
        success: ok,
        userId: user?.id,
    })
    return ok
}


export async function getSessionPayloadForPhoneNumber(phoneNumber: string, organizationId?: string, isInteractiveLogin: boolean = false): Promise<SessionPayload | null> {

    const sessionPayload: SessionPayload = {
        phoneNumber: phoneNumber,
        isVentlyAdmin: false,
        userId: '',
        hostOrganizations: [],
        currentHostOrganizationId: undefined
    }

    const user = await userService.getUserByPhoneNumber(normalizePhoneNumber(phoneNumber))


    if (user) {

        if (isInteractiveLogin && !user.has_logged_in) {
            logger.auth.info('Marking user as logged in', { action: 'markUserAsLoggedIn' }, { userId: user.id })
            await userService.markUserAsLoggedIn(user.id!)
            user.has_logged_in = true
        }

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
                        logger.auth.warn('User lacks access to organization', {
                            action: 'getSessionPayloadForPhoneNumber',
                            userId: user.id,
                            organizationId,
                        })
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

    logger.auth.debug('Session payload built', { action: 'getSessionPayloadForPhoneNumber' }, {
        userId: sessionPayload.userId || undefined,
        hasHostOrgs: sessionPayload.hostOrganizations.length > 0,
        currentHostOrgId: sessionPayload.currentHostOrganizationId,
        isVentlyAdmin: sessionPayload.isVentlyAdmin,
    })
    return sessionPayload
}