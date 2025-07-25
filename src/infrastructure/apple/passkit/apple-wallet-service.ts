import 'server-only';

import { generatePass } from './pass-json';
import { eventService } from '@/dal/services/event-service';
import { ticketsService } from '@/dal/services/tickets-service';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { EventDTO } from '@/dal/dto/event.dto';
import {  PKPass } from 'passkit-generator';

export interface AppleWalletServiceError extends Error {
  code: 'TICKET_NOT_FOUND' | 'EVENT_NOT_FOUND' | 'ATTENDEE_NOT_FOUND' | 'USER_NOT_FOUND' | 'CONFIG_ERROR' | 'GENERATION_ERROR';
}

/**
 * Service for generating Apple Wallet passes
 */
export class AppleWalletService {
  private config = this.getFallbackConfig();

  /**
   * Generate an Apple Wallet pass for a ticket
   * @param ticketId - The ticket ID
   * @returns Promise<Buffer> - The generated pass buffer
   */
  async generatePassForTicket(ticketId: string): Promise<PKPass> {
    try {
      // Fetch ticket data
      const ticket = await this.fetchTicketData(ticketId);
      if (!ticket) {
        throw this.createError('TICKET_NOT_FOUND', `Ticket with ID ${ticketId} not found`);
      }

      // Fetch event data
      const event = await this.fetchEventData(ticket.event_id);
      if (!event) {
        throw this.createError('EVENT_NOT_FOUND', `Event with ID ${ticket.event_id} not found`);
      }

      // Get ticket tier name
      const ticketTierName = this.getTicketTierName(event, ticket.ticket_tier_id);

console.log(event);
      // Generate the pass
      const pass = await generatePass(event.name, event.event_times.start_date, ticketTierName ?? "General Admission", event.location, ticket.id ?? "Unknown");

console.log(pass);
      return pass;

    } catch (error) {
      if (error instanceof Error && 'code' in error) {
        throw error;
      }
      throw this.createError('GENERATION_ERROR', `Failed to generate pass: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate Apple Wallet passes for multiple tickets
   * @param ticketIds - Array of ticket IDs
   * @returns Promise<Array<{ ticketId: string; buffer: Buffer; filename: string }>>
   */
 public async generatePassesForTickets(ticketIds: string[]) {
    const results = []
    for (const ticketId of ticketIds) {
      const pass = await this.generatePassForTicket(ticketId);
      results.push(pass);
    }
    const pack = PKPass.pack(...results);
    return pack;
  }

  /**
   * Fetch ticket data by ID
   */
  private async fetchTicketData(ticketId: string): Promise<TicketDTO | null> {
    try {
      return await ticketsService.findById(ticketId);
    } catch (error) {
      console.error('Error fetching ticket data:', error);
      return null;
    }
  }

  /**
   * Fetch event data by ID
   */
  private async fetchEventData(eventId: string): Promise<EventDTO | null> {
    try {
      return await eventService.findById(eventId);
    } catch (error) {
      console.error('Error fetching event data:', error);
      return null;
    }
  }

  /**
   * Get ticket tier name from event data
   */
  private getTicketTierName(event: EventDTO, ticketTierId: string): string | undefined {
    return event.ticket_tiers?.find(tier => tier.id === ticketTierId)?.name;
  }

  /**
   * Create a service error
   */
  private createError(code: AppleWalletServiceError['code'], message: string): AppleWalletServiceError {
    const error = new Error(message) as AppleWalletServiceError;
    error.code = code;
    return error;
  }

  /**
   * Get fallback configuration for development/testing
   */
  private getFallbackConfig() {
    return {
      teamId: '93DLE8Z9ZZ',
      passTypeId: 'pass.com.synergetechsolutions.concerts',
      certificatePath: './assets/applepass.p12',
      certificatePassword: '',
      organizationName: 'Vently',
      passDescription: 'Event Ticket',
    };
  }
}

// Export singleton instance
export const appleWalletService = new AppleWalletService(); 