import { OrganizationMembership } from "@/dal/dto/user.dto"
import { encrypt, decrypt } from "../crypto"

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


export async function getTemporarySession(phoneNumber: string): Promise<string> {
    const temporarySessionPayload = { phoneNumber: phoneNumber }
    if (temporarySessionPayload) {
        return await encrypt(temporarySessionPayload)
    }
    return ''
}

export async function resolveTemporarySession(temporarySession: string): Promise<string | null> {
    const temporarySessionPayload = await decrypt(temporarySession) as TemporarySessionPayload | null
    if (temporarySessionPayload) {
        return temporarySessionPayload.phoneNumber
    }
    return null
}