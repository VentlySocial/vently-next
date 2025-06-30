'use server'

import { EventDTO, EventStatus, TicketingType } from '@/dal/dto/event.dto';
import { eventService } from '@/dal/services/event-service';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { FormState } from '@/types/form-state';
import { extractColorFromImage } from './colors';


export async function upsertEvent(
  eventId: string | undefined,
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        message: 'Unauthorized',
      };
    }

    // Get all form data
    const eventName = formData.get('eventName') as string;
    const eventDescription = formData.get('eventDescription') as string;
    const startDate = new Date(formData.get('startDate') as string);
    const endDate = new Date(formData.get('endDate') as string);
    const timezone = formData.get('timezone') as string;
    const address = formData.get('address') as string;
    const latitude = parseFloat(formData.get('latitude') as string);
    const longitude = parseFloat(formData.get('longitude') as string);
    const organizationId = session?.currentOrganization?.organization_id;
    const flyerImageId = formData.get('imageId') as string;
    const imageLink = formData.get('imageLink') as string;
    const userId = session?.userId;

    // Basic validation
    const errors: Record<string, string[]> = {};
    if (!eventName) errors.eventName = ['Event name is required'];
    if (!startDate || isNaN(startDate.getTime())) errors.startDate = ['Valid start date is required'];
    if (!endDate || isNaN(endDate.getTime())) errors.endDate = ['Valid end date is required'];
    if (!address) errors.address = ['Address is required'];
    if (isNaN(latitude) || isNaN(longitude)) errors.coordinates = ['Valid location is required'];
    if (startDate >= endDate) {
      errors.startDate = ['Start date must be before end date'];
      return {
        success: false,
        message: 'Validation failed from date',
        errors,
      };
    }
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


    const color = await extractColorFromImage(imageLink)
    // Shared event data
    const eventData: Partial<EventDTO> = {
      name: eventName!,
      description: eventDescription,
      flyer_image_id: flyerImageId,
      event_times: {
        start_date: startDate,
        end_date: endDate,
        timezone: timezone,
      },
      location: {
        name: address,
        address: address,
        city: 'Unknown',
        state: 'Unknown',
        zip_code: '00000',
        coordinates: {
          latitude: latitude,
          longitude: longitude,
        },
      },
      primary_color: color
    };

    

    if (eventId) {
      // Edit event
      const updatedEvent = await eventService.updateEvent(eventId, eventData);
      if (!updatedEvent) {
        throw new Error('Failed to update event');
      }
      revalidatePath('/events');
      revalidatePath(`/events/${eventId}`);
      redirect(`/events/${eventId}`);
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
      await eventService.createEvent(createData as EventDTO);
      revalidatePath('/events');

    }
    // Should never reach here
    return { success: true, message: 'Success' };
  } catch (error) {
    console.error('Error upserting event:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to upsert event',
    };
  } finally {
    redirect('/events');
  }
}

