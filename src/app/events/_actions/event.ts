'use server'

import { EventDTO, EventStatus, TicketingType } from '@/dal/dto/event.dto';
import { eventService } from '@/dal/services/event-service';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { EventFormState } from '@/types/event-form-state';
import { FormState } from '@/types/form-state';
import { sanitizeForDatabase } from '@/lib/text-sanitization';


export async function upsertEvent(
  eventId: string | undefined,
  prevState: FormState | null,
  formData: FormData
): Promise<EventFormState> {
  console.log("upsertEvent", eventId, prevState, formData)
  try {
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        message: 'Unauthorized',
      };
    }
    console.log("session", session)

    // Get all form data
    const eventName = formData.get('eventName') as string;
    const eventDescription = formData.get('eventDescription') as string;
    const startDate = new Date(formData.get('startDate') as string);
    const endDate = formData.get('endDate') ? new Date(formData.get('endDate') as string) : undefined;
    const timezone = formData.get('timezone') as string;
    const address = formData.get('address') as string;
    const latitude = parseFloat(formData.get('latitude') as string);
    const longitude = parseFloat(formData.get('longitude') as string);
    const organizationId = session?.currentOrganization?.organization_id;
    const flyerImageId = formData.get('imageId') as string;
    const userId = session?.userId;

    // Basic validation
    const errors: Record<string, string[]> = {};
    if (!eventName) errors.eventName = ['Event name is required'];
    if (!startDate || isNaN(startDate.getTime())) errors.startDate = ['Valid start date is required'];
    if (endDate && isNaN(endDate.getTime())) errors.endDate = ['Valid end date is required'];
    if (!address) errors.address = ['Address is required'];
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) errors.coordinates = ['Valid location is required'];
    console.log("errors", errors)
    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: 'Validation failed',
        errors,
      };
    }

    if (!eventId && (!organizationId || !userId)) {
      redirect('/login');
    }

    // Shared event data
    const eventData: Partial<EventDTO> = {
      name: sanitizeForDatabase(eventName!, 50),
      description: sanitizeForDatabase(eventDescription, 500),
      flyer_image_id: sanitizeForDatabase(flyerImageId),
      event_times: {
        start_date: startDate,
        end_date: endDate,
        timezone: sanitizeForDatabase(timezone),
      },
      location: {
        name: sanitizeForDatabase(address, 50),
        address: sanitizeForDatabase(address, 100),
        city: 'Unknown',
        state: 'Unknown',
        zip_code: '00000',
        coordinates: {
          latitude: latitude,
          longitude: longitude,
        },
      },
    };
    console.log("eventData", eventData)

    if (eventId) {
      // Edit event
      console.log("eventId", eventId, eventData)
      const updatedEvent = await eventService.updateEvent(eventId, eventData);
      if (!updatedEvent) {
        throw new Error('Failed to update event');
      }
      return { success: true, message: 'Event updated successfully', eventId: eventId };
    } else {
      // Create event
      const createData = {
        ...eventData,
        ticketing_type: TicketingType.FIRST_PARTY,
        geo_area_name: 'San Francisco',
        status: EventStatus.ACTIVE,
        organization_id: organizationId!,
        created_by_id: userId!,
        is_event_series: false,
        is_scrapped: false,
        music_genres: [],
        web_links: [],
      };
      console.log("createData", createData)
      const createdEvent = await eventService.createEvent(createData as EventDTO);
      return { success: true, message: 'Event created successfully', eventId: createdEvent.id };
    }
    // Should never reach here
    return { success: true, message: 'Success' };
  } catch (error) {
    console.error('Error upserting event:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to upsert event',
    };
  }
}

