import 'server-only'

import { config } from '@/configs/config'
import { cookies } from 'next/headers'
import { getSessionPayloadForPhoneNumber } from '../auth'
import { encrypt, decrypt } from '../crypto'
import { SessionPayload } from './common-session'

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
    const payload = await getSessionPayloadForPhoneNumber(session.phoneNumber, organizationId, true)
    if (payload) {
      await updateSessionWithPayload(payload)
    }
  }
}

export async function switchOrganization(organizationId: string): Promise<SessionPayload | null> {
  const session = await getSession()
  if (session) {
    const payload = await getSessionPayloadForPhoneNumber(session.phoneNumber, organizationId, true)
    if (payload) {
      await updateSessionWithPayload(payload)
    }
    return payload
  }
  return null
}