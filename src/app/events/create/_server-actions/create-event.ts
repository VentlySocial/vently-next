// src/app/events/create/_server-actions/create-event.ts
'use server';

import { EventStatus, TicketingType } from '@/dal/dto/event.dto';
import { eventService } from '@/dal/services/event-service';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export type CreateEventState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export async function createEvent(
  prevState: CreateEventState | null,
  formData: FormData
): Promise<CreateEventState> {
  try {
    const session = await getSession()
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
    const userId = session?.userId;
    const featured = formData.get('featured') === 'on';

    // Basic validation
    const errors: Record<string, string[]> = {};
    
    if (!eventName) errors.eventName = ['Event name is required'];
    if (!startDate || isNaN(startDate.getTime())) errors.startDate = ['Valid start date is required'];
    if (!endDate || isNaN(endDate.getTime())) errors.endDate = ['Valid end date is required'];
    if (!address) errors.address = ['Address is required'];
    if (isNaN(latitude) || isNaN(longitude)) errors.coordinates = ['Valid location is required'];

    if(startDate >= endDate) {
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

    if(!organizationId || !userId) {
      redirect('/login')
    }

    // Create event data object
    const eventData = {
      name: eventName,
      description: eventDescription,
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
      ticketing_type: TicketingType.NONE,
      third_party_ticketing_details: {
        provider_name: 'none',
        event_page_url: 'https://example.com/events/placeholder'
      },
      geo_area_name: address,
      status: EventStatus.ACTIVE,
      organization_id: organizationId,
      created_by_id: userId,
      is_event_series: false,
      is_scrapped: false,
      featured: featured,
      music_genres: [],
      web_links: [],
    };

    // Call the event service
    await eventService.createEvent(eventData);
    
    // Revalidate the events page
    revalidatePath('/events'); 
  } catch (error) {
    console.error('Error creating event:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Failed to create event',
    };
  } finally {
    redirect('/events');
  }
}