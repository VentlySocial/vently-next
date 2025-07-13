export const dynamic = 'force-dynamic'

import { eventService } from "@/dal/services/event-service";
import { userService } from "@/dal/services/user-service";
import { organizationService } from "@/dal/services/organization-service";
import { attendeeService } from "@/dal/services/attendee-service";
import { transactionService } from "@/dal/services/transaction-service";
import { mobilePushService } from "@/dal/services/mobile-push-service";

export default async function DevDumpPage() {
  try {
    const [events, users, organizations, attendees, transactions, mobilePushTokens] = await Promise.all([
      eventService.findAll(),
      userService.findAll(),
      organizationService.findAll(),
      attendeeService.findAll(),
      transactionService.findAll(),
      mobilePushService.findAll(),
    ]);

    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold">MongoDB Data Dump</h1>
        
        <div className="grid gap-6">
          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Events ({events.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(events, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Users ({users.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(users, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Organizations ({organizations.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(organizations, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Attendees ({attendees.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(attendees, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Transactions ({transactions.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(transactions, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Mobile Push Tokens ({mobilePushTokens.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(mobilePushTokens, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-red-500">Error Loading Data</h1>
        <pre className="text-sm bg-red-900/20 p-4 rounded">
          {error instanceof Error ? error.message : 'Unknown error occurred'}
        </pre>
      </div>
    );
  }
}

