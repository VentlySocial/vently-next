import "server-only"

import { SignJWT, jwtVerify } from 'jose'
import { SessionPayload, TemporarySessionPayload } from "./session/common"
import { config } from "@/configs/config"

const encodedKey = new TextEncoder().encode(config.jwt.secret)

export async function encrypt(payload: SessionPayload | TemporarySessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}

export async function decrypt(session: string | undefined = '') {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch {
    console.log('Failed to verify session: ' + session)
  }
}