import 'server-only'

import { SignJWT, jwtVerify } from 'jose'
import { config } from '@/configs/config'
import { cookies } from 'next/headers'
import { OrganizationMembership } from '@/dal/dto/user.dto'
import { getSessionPayloadForPhoneNumber } from './auth'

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

const encodedKey = new TextEncoder().encode(config.jwt.secret)
 
async function encrypt(payload: SessionPayload | TemporarySessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}
 
async function decrypt(session: string | undefined = '') {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch {
    console.log('Failed to verify session')
  }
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

export async function getSession() {
    const session = (await cookies()).get(config.auth.cookieName)?.value
    if (session) {
        return await decrypt(session) as SessionPayload | null
    }
    return null
}

export async function updateSession() {
  const session = (await cookies()).get(config.auth.cookieName)?.value
  const payload = await decrypt(session)
 
  if (!session || !payload) {
    return null
  }
 
  await updateSessionWithPayload(payload as SessionPayload)
}

export async function updateSessionWithPayload(payload: SessionPayload) {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
 
  const cookieStore = await cookies()
  cookieStore.set(config.auth.cookieName, await encrypt(payload), {
    httpOnly: true,
    secure: true,
    expires: expires,
    sameSite: 'lax',
    path: '/',
  })
}

  export async function deleteSession() {
    const cookieStore = await cookies()
    cookieStore.delete(config.auth.cookieName)
  }

  export async function resyncSession(organizationId?: string) {
    const session = await getSession()
    if (session) {
        const payload = await getSessionPayloadForPhoneNumber(session.phoneNumber, organizationId)
        if (payload) {
            await updateSessionWithPayload(payload)
        }
    }
  }

  export async function switchOrganization(organizationId: string) : Promise<SessionPayload | null> {
    const session = await getSession()
    if (session) {
        const payload = await getSessionPayloadForPhoneNumber(session.phoneNumber, organizationId)
        if (payload) {
            await updateSessionWithPayload(payload)
        }
        return payload
    }
    return null
  }