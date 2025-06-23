import { BaseRepository } from './base-repository';
import { TicketDocument, Ticket, TicketDocumentToDTO, TicketDTOToTicketDocument } from '@/infrastructure/mongodb/models/tickets';
import { TicketDTO } from '@/dal/dto/tickets.dto';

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
  async checkInTickets(eventId: string, attendeeId: string, ticketTierId: string, checkInCount: number): Promise<TicketDTO | null> {
    await this.ensureConnection();
    if (!eventId || !attendeeId || !ticketTierId || checkInCount <= 0) {
      throw new Error('Invalid input');
    } 

    const tickets = await this.model.find({ eventId, attendeeId, ticketTierId });
    if (!tickets || tickets.length === 0) {
      throw new Error('Ticket not found');
    }

    const checkInTotal = tickets.reduce((total, ticket) => ticket.is_checked_in ? total + 1 : total, 0);

    if(checkInTotal + checkInCount > tickets.length) {
      throw new Error('Cannot check in more tickets than purchased');
    }
    
    return this.model.findOneAndUpdate(
      { eventId, attendeeId, ticketTierId },
      { $inc: { checkInCount } },
      { new: true }
    );
  }

  
}

export const ticketsRepository = new TicketsRepository();