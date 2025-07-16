"use server"

import { deleteSession, SessionPayload, switchOrganization } from "@/lib/session"

export async function logout() {
    await deleteSession()
  }

  export async function switchOrg(organizationId: string) : Promise<SessionPayload | null> {
    console.log('switching org', organizationId)
    const session = await switchOrganization(organizationId)
    if (session) {
      return session
    }
    return null
  }