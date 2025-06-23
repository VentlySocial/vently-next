import { BaseService } from './base-service';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { TicketDocument, Ticket, TicketDocumentToDTO, TicketDTOToTicketDocument } from '@/infrastructure/mongodb/models/tickets';
import { TicketsRepository, ticketsRepository } from '../repositories/tickets-repository';

export class TicketsService extends BaseService<
  TicketDTO,
  TicketDocument,
  typeof TicketDocumentToDTO,
  typeof TicketDTOToTicketDocument,
  TicketsRepository
> {
  constructor() {
    super(Ticket, ticketsRepository, TicketDocumentToDTO, TicketDTOToTicketDocument);
  }
}

export const ticketsService = new TicketsService(); 