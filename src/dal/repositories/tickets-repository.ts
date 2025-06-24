import { BaseRepository } from './base-repository';
import { TicketDocument, Ticket, TicketDocumentToDTO, TicketDTOToTicketDocument } from '@/infrastructure/mongodb/models/tickets';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import console from 'console';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';

export class TicketsRepository extends BaseRepository<
  TicketDocument,
  TicketDTO,
  typeof TicketDocumentToDTO,
  typeof TicketDTOToTicketDocument
> {
  constructor() {
    super(Ticket, TicketDocumentToDTO, TicketDTOToTicketDocument);
  }
  async getTicketsByEvent(eventId: string): Promise<TicketDTO[]> {
    await this.ensureConnection();
    return this.model.find({ event_id: eventId });
  }

  async getTicketsByAttendeeAndEvent(attendeeId: string, eventId: string): Promise<TicketDTO[]> {
    await this.ensureConnection();
    console.log('Querying tickets for attendee:', attendeeId, 'event:', eventId);
    const ticketDocs = await this.model.find({ 
      attendee_id: toMongooseId(attendeeId),
      event_id: toMongooseId(eventId)
    });
    console.log('Found tickets:', ticketDocs);
    return ticketDocs.map(doc => this.toDTO(doc));
  }
  async checkInTickets(eventId: string, attendeeId: string, ticketTierId: string, checkInCount: number): Promise<TicketDTO | null> {
    await this.ensureConnection();
    if (!eventId || !attendeeId || !ticketTierId || checkInCount <= 0) {
      throw new Error('Invalid input');
    } 
    
    console.log("Checking in tickets for event", eventId, "attendee", attendeeId, "ticket tier", ticketTierId, "check in count", checkInCount);
    
    try {
      // First check if tickets exist for this event, attendee, and ticket tier
      const tickets = await this.model.find({ 
        event_id: toMongooseId(eventId),
        attendee_id: toMongooseId(attendeeId),
        ticket_tier_id: ticketTierId 
      });

      console.log('Found tickets:', tickets);

      if (!tickets || tickets.length === 0) {
        console.error('No tickets found for event:', eventId, 'attendee:', attendeeId, 'ticketTier:', ticketTierId);
        throw new Error('Ticket not found');
      }

      const checkInTotal = tickets.reduce((total, ticket) => ticket.is_checked_in ? total + 1 : total, 0);

      if(checkInTotal + checkInCount > tickets.length) {
        throw new Error('Cannot check in more tickets than purchased');
      }
      
      // Find the first ticket that's not checked in yet
      const ticketToCheckIn = tickets.find(ticket => !ticket.is_checked_in);
      
      if (!ticketToCheckIn) {
        throw new Error('No unchecked tickets available to check in');
      }
      
      // Update the ticket's check-in status
      const updatedTicket = await this.model.findByIdAndUpdate(
        ticketToCheckIn._id,
        { 
          is_checked_in: true,
          checked_in_at: new Date()
        },
        { new: true }
      );
      
      if (!updatedTicket) {
        throw new Error('Failed to update ticket status');
      }
      
      return this.toDTO(updatedTicket);
    } catch (error) {
      console.error('Error in checkInTickets:', error);
      throw error;
    }
  }

  
}

export const ticketsRepository = new TicketsRepository();