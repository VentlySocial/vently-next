import { getSession } from "@/lib/session";
import Link from "next/link";
import { Metadata } from "next";
import { eventService, ticketsService } from "@/dal/services";
import { EventDTO } from "@/dal/dto/event.dto";
import { generateQrCodeData } from "@/lib/qrcodes";
import QrCode from "@/components/qr-code";

interface Ticket {
  id: string;
  eventName: string;
  eventDate: Date;
  eventLocation: string;
  qrCodeUrl: string;
}

async function getUserTickets(userId: string): Promise<Ticket[]> {
  const events = new Map<string, EventDTO>()
  const t = await ticketsService.getTicketsByUserId(userId)
  const tickets: Ticket[] = []
  for (const ticket of t) {
    if (!events.has(ticket.event_id)) {
      const event = await eventService.getEventById(ticket.event_id)
      if (event) {
        events.set(ticket.event_id, event)
      }
    }
    tickets.push({
      id: ticket.id!,
      eventName: events.get(ticket.event_id)?.name ?? '',
      eventDate: events.get(ticket.event_id)?.event_times?.start_date ?? new Date(),
      eventLocation: events.get(ticket.event_id)?.location?.name ?? '',
      qrCodeUrl: await generateQrCodeData(ticket.id!),
    })
  }

  return tickets
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const metadata: Metadata = {
  title: "Vently :: My Tickets",
  description: "View and manage your event tickets on Vently.",
};

export default async function TicketsPage() {
  const session = await getSession();

  if (!session || !session.userId) {
    return (
      <main className="flex flex-col min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Sign in to view your tickets</h1>
          <Link
            href="/login?redirect=/tickets"
            className="inline-block px-6 py-2 rounded-md bg-primary text-white font-medium hover:bg-primary/90 transition"
          >
            Sign In
          </Link>
        </div>

      </main>
    );
  }

  const tickets = await getUserTickets(session.userId);

  return (
    <main className="flex flex-col min-h-screen bg-background">
      <div className="container mx-auto px-4 py-10 max-w-2xl flex-1">
        <h1 className="text-3xl font-bold mb-8 text-center mb-12">My Tickets</h1>
        {tickets.length === 0 ? (
          <div className="text-center text-muted-foreground">
            You have no tickets yet.
          </div>
        ) : (
          <ul className="space-y-6 flex flex-col gap-24">
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                className="bg-white/5 border border-neutral-800 rounded-xl p-6 flex flex-col md:flex-row items-center md:items-start gap-6 shadow-sm"
              >
                <div className="flex-1">
                  <h2 className="text-xl font-semibold mb-1">{ticket.eventName}</h2>
                  <div className="text-sm text-muted-foreground mb-1">
                    {formatDate(ticket.eventDate.toISOString())}
                  </div>
                  <div className="text-sm text-neutral-400">{ticket.eventLocation}</div>
                </div>
                <div className="w-28 h-28 flex-shrink-0 flex items-center justify-center">
                  <QrCode data={ticket.qrCodeUrl} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
