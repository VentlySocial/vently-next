import { OrganizationMembership } from "@/dal/dto/user.dto"

export type SessionPayload = {
    phoneNumber: string
    userId: string
    isVentlyAdmin: boolean
    hostOrganizations: OrganizationMembership[]
    currentHostOrganizationId?: string
}

export type TemporarySessionPayload = {
    phoneNumber: string
}