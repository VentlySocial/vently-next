import { eventService } from "@/dal";

export default async function DbEventNames() {

    const data = await eventService.getItems()
    console.log(data)

    return (
        <div>
            {data.map((event) => 
                <div key={event.id}>
                    <div>{event.name}</div>
                </div>)
            }
        </div>
    )
}