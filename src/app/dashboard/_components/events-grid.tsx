import { EventCard } from "@/components/event-card";

const pastEvents = [
  {
    id: 1,
    title: "Summer House Music Festival 2023",
    date: "July 15",
    time: "2:00 PM",
    image: "5.jpg",
    guestCount: 850,
    maxGuests: 1000,
    remainingSeats: 0,
    revenue: "$42500.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 2,
    title: "Winter Techno Night",
    date: "December 10",
    time: "10:00 PM",
    image: "4.jpg",
    guestCount: 450,
    maxGuests: 500,
    remainingSeats: 0,
    revenue: "$22500.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 3,
    title: "Spring Jazz Festival",
    date: "April 22",
    time: "4:00 PM",
    image: "2.jpg",
    guestCount: 600,
    maxGuests: 600,
    remainingSeats: 0,
    revenue: "$30000.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 4,
    title: "Autumn House Classics",
    date: "October 5",
    time: "8:00 PM",
    image: "3.jpg",
    guestCount: 380,
    maxGuests: 400,
    remainingSeats: 0,
    revenue: "$19000.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 5,
    title: "New Year's Eve Special",
    date: "December 31",
    time: "9:00 PM",
    image: "1.jpg",
    guestCount: 950,
    maxGuests: 1000,
    remainingSeats: 0,
    revenue: "$47500.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 6,
    title: "Summer Beach Party",
    date: "August 12",
    time: "3:00 PM",
    image: "8.jpg",
    guestCount: 700,
    maxGuests: 800,
    remainingSeats: 0,
    revenue: "$35000.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 7,
    title: "Halloween Special",
    date: "October 31",
    time: "9:00 PM",
    image: "7.jpg",
    guestCount: 550,
    maxGuests: 600,
    remainingSeats: 0,
    revenue: "$27500.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  },
  {
    id: 8,
    title: "Christmas Special",
    date: "December 24",
    time: "7:00 PM",
    image: "1.jpg",
    guestCount: 480,
    maxGuests: 500,
    remainingSeats: 0,
    revenue: "$24000.00",
    pendingPayout: "$0.00",
    isDraft: false,
    isPast: true
  }
];

const upcomingEvents = [
  {
    id: 1,
    title: "SET with Hernan Cattaneo (Sudbeat) 4 Hour Extended Set",
    date: "Thursday",
    time: "6:00 PM",
    image: "1.jpg",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$10421.92",
    pendingPayout: "$402.89",
    isDraft: false,
    isPast: false
  },
  {
    id: 2,
    title: "ChaseWest",
    date: "Friday",
    time: "22:00 PM",
    image: "2.jpg",
    guestCount: 475,
    maxGuests: 585,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  },
  {
    id: 3,
    title: "DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe",
    date: "Thursday",
    time: "6:00 PM",
    image: "3.jpg",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  },
  {
    id: 4,
    title: "Cocktail Party",
    date: "Thursday",
    time: "6:00 PM",
    image: "4.jpg",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  },
  {
    id: 5,
    title: "Sander Van Doorn",
    date: "Thursday",
    time: "6:00 PM",
    image: "5.jpg",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  },
  {
    id: 6,
    title: "Piezo & Buckley PRESENTED BY Public Works, Pixie Pop & Garage Access",
    date: "Friday",
    time: "22:00 PM",
    image: "6.jpg",
    guestCount: 475,
    maxGuests: 585,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  },
  {
    id: 7,
    title: "DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe",
    date: "Thursday",
    time: "6:00 PM",
    image: "7.jpg",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  },
  {
    id: 8,
    title: "DJ Spinna presents Soul Slam",
    date: "Thursday",
    time: "6:00 PM",
    image: "8.jpg",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: false,
    isPast: false
  }
];

const draftEvents = [
  {
    id: 1,
    title: "Draft Event 1",
    date: "Thursday",
    time: "6:00 PM",
    image: "1.jpg",
    guestCount: 0,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: true,
    isPast: false
  },
  {
    id: 2,
    title: "Draft Event 2",
    date: "Thursday",
    time: "6:00 PM",
    image: "2.jpg",
    guestCount: 0,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99",
    isDraft: true,
    isPast: false
  }];

interface EventsGridProps {
  activeTab: string;
  events: EventDTO[];
}

export function EventsGrid({ activeTab, events }: EventsGridProps) {
  const events = activeTab === 'Upcoming' ? upcomingEvents : activeTab === 'Drafts' ? draftEvents : activeTab === 'Past' ? pastEvents : [];

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400">
        <p>No {activeTab.toLowerCase()} events found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-[1232px]">
      {Array.from({ length: Math.ceil(events.length / 4) }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {events.slice(rowIndex * 4, (rowIndex + 1) * 4).map((event) => (
            <EventCard key={event.id} {...event} />
          ))}
        </div>
      ))}
    </div>
  );
}