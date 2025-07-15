import { getSession } from "@/lib/session";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";

interface Ticket {
  id: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  qrCodeUrl: string;
}

async function getUserTickets(): Promise<Ticket[]> {
  // Replace with your actual data fetching logic
  // Example static data for demonstration
  return [
    {
      id: "1",
      eventName: "Vently Summer Bash",
      eventDate: "2024-07-15T19:00:00Z",
      eventLocation: "Downtown LA Rooftop",
      qrCodeUrl: "/api/figma-assets/localhost/qr1.png",
    },
    {
      id: "2",
      eventName: "Tech Mixer",
      eventDate: "2024-08-02T18:30:00Z",
      eventLocation: "SF Civic Center",
      qrCodeUrl: "/api/figma-assets/localhost/qr2.png",
    },
  ];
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

  const tickets = await getUserTickets();

  return (
    <main className="flex flex-col min-h-screen bg-background">
      <div className="container mx-auto px-4 py-10 max-w-2xl flex-1">
        <h1 className="text-3xl font-bold mb-8 text-center">My Tickets</h1>
        {tickets.length === 0 ? (
          <div className="text-center text-muted-foreground">
            You have no tickets yet.
          </div>
        ) : (
          <ul className="space-y-6">
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                className="bg-white/5 border border-neutral-800 rounded-xl p-6 flex flex-col md:flex-row items-center md:items-start gap-6 shadow-sm"
              >
                <div className="flex-1">
                  <h2 className="text-xl font-semibold mb-1">{ticket.eventName}</h2>
                  <div className="text-sm text-muted-foreground mb-1">
                    {formatDate(ticket.eventDate)}
                  </div>
                  <div className="text-sm text-neutral-400">{ticket.eventLocation}</div>
                </div>
                <div className="w-28 h-28 flex-shrink-0 flex items-center justify-center">
                  {/* Figma Dev Mode MCP: Use localhost QR code asset directly */}
                  <Image
                    src={ticket.qrCodeUrl}
                    alt={`QR code for ${ticket.eventName}`}
                    width={112}
                    height={112}
                    className="rounded-lg border border-neutral-700 bg-white object-contain"
                    loading="lazy"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
