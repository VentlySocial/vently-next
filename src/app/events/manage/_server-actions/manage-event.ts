'use server';

import { EventDTO } from '@/dal/dto/event.dto';
import { eventService } from '@/dal/services/event-service';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

import { redirect } from 'next/navigation';
import { FormState } from '@/types/form-state';

export async function manageEvent(
  eventId: string,
  prevState: FormState   | null,
  formData: FormData
){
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

    // Create event update data object
    const updateData: Partial<EventDTO> = {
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
      featured: featured,
    };

    // Call the event service to update the event
    const updatedEvent = await eventService.updateEvent(eventId, updateData);
    
    if (!updatedEvent) {
      throw new Error('Failed to update event');
    }
    
    // Revalidate the events and event detail pages
    revalidatePath('/events');
    revalidatePath(`/events/${eventId}`);
    

  
  } catch (error) {
    console.error('Error updating event:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Failed to update event',
    };
  } finally {
    redirect(`/events/${eventId}`);
  }
}