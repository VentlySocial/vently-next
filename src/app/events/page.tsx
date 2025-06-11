import { getEventsAction } from "./server-actions/get-events"
import DbEventNames from "./test/db-event-names"

// Keep the page dynamic but add revalidation
export const dynamic = 'force-dynamic'
export const revalidate = 60 // Cache for 60 seconds

export default async function EventsPage() {
    const events = await getEventsAction()
    return (
        <div>
            <h1>Testing SSR for events</h1>
            <h2>From page</h2>
            {events.map((event) => (
                <div key={event.id}>
                    <h2>{event.name}</h2>
                </div>
            ))}
            <h2>From component</h2>
            <DbEventNames/>
        </div>
    )
}