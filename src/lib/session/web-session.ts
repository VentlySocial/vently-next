import 'server-only'

import { config } from '@/configs/config'
import { cookies } from 'next/headers'
import { getSessionPayloadForPhoneNumber } from '../auth'
import { encrypt, decrypt } from '../crypto'
import { SessionPayload } from './common'
import { logger } from '../logger'

export async function getSession() {
  const session = (await cookies()).get(config.auth.cookieName)?.value
  if (session) {
    const payload = await decrypt(session) as SessionPayload | null
    if (!payload) {
      logger.session.debug('Session cookie present but decrypt returned null', { action: 'getSession' })
    }
    return payload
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
  logger.session.info('Session updated', { action: 'updateSessionWithPayload' }, {
    userId: payload.userId,
    currentHostOrganizationId: payload.currentHostOrganizationId,
    isVentlyAdmin: payload.isVentlyAdmin,
  })
}

export async function deleteSession() {
  logger.session.info('Session deleted (logout)', { action: 'deleteSession' })
  const cookieStore = await cookies()
  cookieStore.delete(config.auth.cookieName)
}

export async function resyncSession(organizationId?: string) {
  const session = await getSession()
  if (session) {
    const payload = await getSessionPayloadForPhoneNumber(session.phoneNumber, organizationId, true)
    if (payload) {
      await updateSessionWithPayload(payload)
      logger.session.info('Session resynced', { action: 'resyncSession' }, {
        userId: payload.userId,
        organizationId,
      })
    } else {
      logger.session.warn('Resync failed: no payload', { action: 'resyncSession' }, { userId: session.userId, organizationId })
    }
  } else {
    logger.session.debug('Resync skipped: no session', { action: 'resyncSession' })
  }
}

export async function switchOrganization(organizationId: string): Promise<SessionPayload | null> {
  const session = await getSession()
  if (session) {
    const payload = await getSessionPayloadForPhoneNumber(session.phoneNumber, organizationId, true)
    if (payload) {
      await updateSessionWithPayload(payload)
      logger.session.info('Organization switched', { action: 'switchOrganization' }, {
        userId: payload.userId,
        organizationId,
      })
    }
    return payload
  }
  logger.session.debug('Switch org skipped: no session', { action: 'switchOrganization' }, { organizationId })
  return null
}