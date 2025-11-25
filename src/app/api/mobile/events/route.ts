import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { eventToMobileEventResponseDTO, MobileEventResponseDTO } from '@/dal/dto/mobile-api/responses/event.response';
import { eventService } from '@/dal/services/event-service';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';

export async function GET(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        const userId = session?.userId;

        const events = await eventService.getAllUpcomingActiveEvents();

        const eventsToReturn: MobileEventResponseDTO[] = [];

        for (const event of events) {
            eventsToReturn.push(await eventToMobileEventResponseDTO(event, userId));
        }
        
        return NextResponse.json(eventsToReturn);
    } catch (error) {
        console.error('Error getting events:', error);
        return MobileErrors.internalServerError();
    }
}