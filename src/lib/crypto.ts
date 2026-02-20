import "server-only"

import { SignJWT, jwtVerify } from 'jose'
import { SessionPayload, TemporarySessionPayload } from "./session/common"
import { config } from "@/configs/config"
import { logger } from "./logger"

const encodedKey = new TextEncoder().encode(config.jwt.secret)

export async function encrypt(payload: SessionPayload | TemporarySessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .sign(encodedKey)
}

export async function decrypt(session: string | undefined = '') {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256']
    })
    return payload
  } catch (err) {
    logger.crypto.warn('Session verification failed', { action: 'decrypt' }, {
      hasSession: Boolean(session?.length),
      sessionLength: typeof session === 'string' ? session.length : 0,
      error: err instanceof Error ? err.message : String(err),
    })
  }
}