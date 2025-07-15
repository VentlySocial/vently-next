"use server"

import { deleteSession, switchOrganization } from "@/lib/session"
import { redirect } from "next/navigation"

export async function logout() {
    await deleteSession()
    redirect('/')
  }

  export async function switchOrg(organizationId: string) {
    await switchOrganization(organizationId)
  }