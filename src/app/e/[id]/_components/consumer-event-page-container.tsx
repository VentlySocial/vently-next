import { ConsumerEventDetails } from "./consumer-event-details";
import { EventDTO, TicketingType } from "@/dal/dto/event.dto";
import { OrganizationDTO } from "@/dal/dto/organization.dto";
import { ConsumerEventTickets } from "./consumer-event-tickets";
import { ConsumerEventDescription } from "./consumer-event-description";
import { ConsumerEventLineupCard } from "./consumer-event-lineup-card";

export function ConsumerEventPageContainer({ event, organization }: { event: EventDTO, organization?: OrganizationDTO }) {
  return (

    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-6 py-8 space-y-6 max-w-5xl">
        <ConsumerEventDetails event={event} organization={organization} />
        <ConsumerEventTickets primary_color={event.primary_color ?? '#000000'} ticket_tiers={event.ticket_tiers ?? []} third_party_ticketing_details={ event.ticketing_type === TicketingType.THIRD_PARTY ? { provider: event.third_party_ticketing_details?.provider_name ?? '', url: event.third_party_ticketing_details?.event_page_url ?? '' } : undefined } />
        {event.description && <ConsumerEventDescription description={event.description} />}
        {event.lineup && <ConsumerEventLineupCard lineup={event.lineup} />}

      </div>
    </div>
  )
}