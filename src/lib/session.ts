import 'server-only'

import { SignJWT, jwtVerify } from 'jose'
import { config } from '@/configs/config'
import { cookies } from 'next/headers'

export type SessionPayload = {
    phoneNumber: string
    userId: string
    roles: string[]
    communityId: string
}
 
const encodedKey = new TextEncoder().encode(config.jwt.secret)
 
async function encrypt(payload: SessionPayload) {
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

export async function getSession() {

    if (config.debug.bypassAuth && process.env.NODE_ENV === 'production') {
        const { hostService } = await import('@/dal/services')

        const hosts = await hostService.getHostsByPhoneNumber('+16505564141')
        if (hosts.length === 0) {
            return null
        }
        const host = hosts[0]

        return {
            phoneNumber: host.phone_number,
            userId: host.id,
            roles: ["admin"],
            communityId: host.communities[0]
        }
    }

    const session = (await cookies()).get(config.auth.cookieName)?.value
    if (session) {
        return await decrypt(session) as SessionPayload | null
    }
    return null
}
 
export async function createSession(payload: SessionPayload) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt(payload)
  const cookieStore = await cookies()
 
  cookieStore.set(config.auth.cookieName, session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

export async function updateSession() {
    const session = (await cookies()).get('session')?.value
    const payload = await decrypt(session)
   
    if (!session || !payload) {
      return null
    }
   
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
   
    const cookieStore = await cookies()
    cookieStore.set(config.auth.cookieName, session, {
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