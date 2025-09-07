import { encrypt, decrypt } from "../crypto"
import { TemporarySessionPayload } from "./common"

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