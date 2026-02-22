import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { eventToMobileEventResponseDTO, MobileEventResponseDTO } from '@/dal/dto/mobile-api/responses/event.response';
import { eventService } from '@/dal/services/event-service';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    const action = 'mobile-events-list';
    try {
        const session = await getSessionFromMobileApiRequest(request);
        const userId = session?.userId;

        const events = await eventService.getAllUpcomingActiveEvents();

        const eventsToReturn: MobileEventResponseDTO[] = [];

        for (const event of events) {
            eventsToReturn.push(await eventToMobileEventResponseDTO(event, userId));
        }

        logger.api.info('Events listed', { action }, { userId, count: eventsToReturn.length });
        return NextResponse.json(eventsToReturn);
    } catch (error) {
        logger.api.error('Error getting events', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}