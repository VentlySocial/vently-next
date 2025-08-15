import { NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { eventToMobileEventResponseDTO, MobileEventResponseDTO } from '@/dal/dto/mobile-api/responses/event.response';
import { eventService } from '@/dal/services/event-service';

export async function GET() {
    try {
        const events = await eventService.getAllUpcomingActiveEvents();

        const eventsToReturn: MobileEventResponseDTO[] = [];

        for (const event of events) {
            eventsToReturn.push(eventToMobileEventResponseDTO(event));
        }
        
        return NextResponse.json(eventsToReturn);
    } catch (error) {
        console.error('Error getting events:', error);
        return MobileErrors.internalServerError();
    }
}