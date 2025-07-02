export const dynamic = 'force-dynamic'

import { eventRepository } from "@/dal/repositories/event-repository";
import { userRepository } from "@/dal/repositories/user-repository";
import { organizationRepository } from "@/dal/repositories/organization-repository";
import { attendeeRepository } from "@/dal/repositories";

export default async function DevDumpPage() {
  try {
    const [events, users, organizations, attendees] = await Promise.all([
      eventRepository.find({}),
      userRepository.find({}),
      organizationRepository.find({}),
      attendeeRepository.find({})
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
        </div>

        <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Attendees ({attendees.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(attendees, null, 2)}
            </pre>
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

