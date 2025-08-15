"use server"

import { OrganizationDTO } from "@/dal/dto/organization.dto"
import { organizationService } from "@/dal/services/organization-service"
import { deleteSession, getSession, switchOrganization } from "@/lib/session/web-session"
import { SessionPayload } from "@/lib/session/common-session"

export async function logout() {
    await deleteSession()
  }

  export async function switchOrg(organizationId: string) : Promise<SessionPayload | null> {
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