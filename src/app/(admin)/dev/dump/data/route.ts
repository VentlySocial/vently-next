"use server"
import { eventService } from "@/dal/services/event-service";
import { userService } from "@/dal/services/user-service";
import { organizationService } from "@/dal/services/organization-service";
import { attendeeService } from "@/dal/services/attendee-service";
import { transactionService } from "@/dal/services/transaction-service";
import { getSession } from "@/lib/session/web-session";

export async function GET() {
  const [events, users, organizations, attendees, transactions] = await Promise.all([
    eventService.findAllRaw(),
    userService.findAllRaw(),
    organizationService.findAllRaw(),
    attendeeService.findAllRaw(),
    transactionService.findAllRaw(),
  ]);

  const session = await getSession();
  if (!session || !session.isVentlyAdmin) {
    return new Response("Forbidden", { status: 403 });
  }

  return Response.json({
    events,
    users,
    organizations,
    attendees,
    transactions,
  });
}
