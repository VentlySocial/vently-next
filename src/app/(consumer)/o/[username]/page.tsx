import { organizationService } from "@/dal/services/organization-service";
import OrganizationPageContainer from "./_components/organization-page-container";
import { eventService } from "@/dal/services/event-service";
import NotFound from "@/app/_not-found/page";
import { attendeeService } from "@/dal/services/attendee-service";
import { getSession } from "@/lib/session/web-session";

export default async function OrganizationPage({params}: {params: Promise<{username: string}>}) {


    const session = await getSession();

    const {username} = await params;

    let organization = await organizationService.getOrganizationByUsername(username);
    if (!organization || organization.id === '0') {
        organization = await organizationService.getOrganizationById(username);
    }

    if (!organization || !organization.id) {
        return <NotFound diagnostic={`Organization not found for username/id: ${username}`} />
    }

    const events = await eventService.getOrganizationEvents(organization.id);

    const attendees = await attendeeService.getAttendeesByOrganization(organization.id);

    const attendeeCount = attendees.length;

    const isFollowing = session && session.userId ? attendees.some(attendee => attendee.id === session.userId) : false;

    return <OrganizationPageContainer organization={organization} events={events} attendeeCount={attendeeCount} isFollowing={isFollowing} />
}