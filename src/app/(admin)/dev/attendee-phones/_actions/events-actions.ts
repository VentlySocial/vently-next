"use server"

import { getSession } from "@/lib/session/web-session"
import { eventService } from "@/dal/services/event-service"

export async function getDevEvents() {
    const session = await getSession()
    if (!session) throw new Error('User not authenticated')
    if (!session.isVentlyAdmin) throw new Error('User does not have access to this action')
    const events = await eventService.getAllUpcomingActiveEvents()
    return events.map(e => ({ id: e.id!, name: e.name }))
}



