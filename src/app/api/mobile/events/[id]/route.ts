import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { eventService } from '@/dal/services/event-service';
import { eventToMobileEventResponseDTO } from '@/dal/dto/mobile-api/responses/event.response';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    const action = 'mobile-events-get';
    try {
        const { id } = await params;

        if (!id) {
            logger.api.warn('Get event: missing id', { action });
            return MobileErrors.badRequest('Event ID is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        const userId = session?.userId;

        const event = await eventService.getEventById(id);
        if (!event) {
            logger.api.warn('Get event: not found', { action }, { eventId: id });
            return MobileErrors.notFound('Event not found');
        }

        const eventResponse = await eventToMobileEventResponseDTO(event, userId);
        logger.api.info('Event retrieved', { action }, { eventId: id, userId });
        return NextResponse.json(eventResponse);
    } catch (error) {
        logger.api.error('Error getting event', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
