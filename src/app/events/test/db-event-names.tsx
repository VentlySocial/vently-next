import { getEventsAction } from "../server-actions/get-events"

export default async function DbEventNames() {

    const events = await getEventsAction()

    return (
        <div>
            {events.map((event) => 
                <div key={event.id}>
                    <div>{event.name}</div>
                </div>)
            }
        </div>
    )
}