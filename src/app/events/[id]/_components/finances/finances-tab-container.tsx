export const dynamic = 'force-dynamic';

// import { attendeeService } from '@/dal/services/attendee-service';
// import { ticketsService } from '@/dal/services/tickets-service';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
// import { AttendeeTicketsData } from './finances-tab';
// import AttendeesTab from './finances-tab';
// import { EventDTO } from '@/dal/dto/event.dto';

// interface AttendeeTabContainerProps {
//   event: EventDTO;
// }

// export default async function AttendeeTabContainer({
//   event,
// }: AttendeeTabContainerProps) {
  export default async function AttendeeTabContainer() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  // Fetch all tickets for the event
  //const eventTickets = await ticketsService.getTicketsByEvent(event.id!);

  // const attendeeIds = new Set<string>(
  //   eventTickets.map((ticket) => ticket.attendee_id)
  // );

  // const attendeeTicketsData: AttendeeTicketsData[] = [];

  // attendeeIds.forEach(async (attendeeId) => {
  //   const attendee = await attendeeService.getAttendeeById(attendeeId);
  //   if (attendee) {
  //     attendeeTicketsData.push({
  //       attendee: attendee,
  //       tickets: eventTickets.filter(
  //         (ticket) => ticket.attendee_id === attendeeId
  //       ),
  //     });
  //   }
  // });

  // return <AttendeesTab attendeeData={attendeeTicketsData} />;
  return <></>
}
