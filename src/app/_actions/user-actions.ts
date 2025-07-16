"use server"

import { deleteSession, switchOrganization } from "@/lib/session"

export async function logout() {
    await deleteSession()
  }

  export async function switchOrg(organizationId: string) : Promise<void> {
    console.log('switching org', organizationId)
    await switchOrganization(organizationId)
  }