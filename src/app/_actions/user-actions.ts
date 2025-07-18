"use server"

import { OrganizationDTO } from "@/dal/dto/organization.dto"
import { organizationService } from "@/dal/services/organization-service"
import { deleteSession, getSession, SessionPayload, switchOrganization } from "@/lib/session"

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

  export async function getAdminOrganizations(): Promise<OrganizationDTO[]> {
    const session = await getSession()
    if (session?.isVentlyAdmin) {
      return await organizationService.getAllOrganizationsForAdmin()
    }
    return []
  }