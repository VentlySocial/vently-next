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
}

export const ticketsRepository = new TicketsRepository(); 