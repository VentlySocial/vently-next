import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { eventService } from '@/dal/services/event-service';
import { eventToMobileEventResponseDTO } from '@/dal/dto/mobile-api/responses/event.response';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return MobileErrors.badRequest('Event ID is required');
        }

        const session = await getSessionFromMobileApiRequest(request);
        const userId = session?.userId;

        const event = await eventService.getEventById(id);
        if (!event) {
            return MobileErrors.notFound('Event not found');
        }

        const eventResponse = await eventToMobileEventResponseDTO(event, userId);
        return NextResponse.json(eventResponse);

    } catch (error) {
        console.error('Error getting event:', error);
        return MobileErrors.internalServerError();
    }
}
