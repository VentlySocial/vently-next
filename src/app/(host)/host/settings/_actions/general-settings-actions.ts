"use server"

import { OrganizationDTO } from "@/dal/dto/organization.dto";
import { EventService } from "@/dal/services/event-service";
import { OrganizationService } from "@/dal/services/organization-service";
import { getSession, resyncSession } from "@/lib/session/web-session";
import { revalidatePath } from "next/cache";

export async function CheckUsernameAvailability(username: string): Promise<boolean> {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    const organizationService = new OrganizationService();
    return await organizationService.checkUsernameAvailability(username, session.currentHostOrganizationId);
}

export async function UpdateOrganization(organization: OrganizationDTO): Promise<void> {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin && (session.currentHostOrganizationId !== organization.id || !session.hostOrganizations.some(o => o.organization_id === organization.id))) {
        throw new Error('User does not have access to this organization');
    }

    const organizationService = new OrganizationService();
    await organizationService.updateOrganization(organization);
    revalidatePath('/host/settings');
}

export async function DeleteOrganization(organizationId: string): Promise<boolean> {

    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin && !session.hostOrganizations.some(o => o.organization_id === organizationId && (o.role === 'admin' || o.role === 'owner'))) {
        throw new Error('User does not have access to delete this organization');
    }

    const organizationService = new OrganizationService();
    await organizationService.deleteOrganization(organizationId);

    const eventService = new EventService();
    await eventService.deleteEventsByOrganizationId(organizationId);

    await resyncSession();

    revalidatePath('/host/settings');
    revalidatePath('/');

    return true;
}