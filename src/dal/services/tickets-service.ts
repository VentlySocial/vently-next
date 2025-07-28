import 'server-only'

import { BaseService, ServiceError } from './base-service';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { TicketDocument, TicketModel, TicketDocumentToDTO, TicketDTOToTicketDocument } from '@/infrastructure/mongodb/models/tickets';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { transactionService } from './transaction-service';
import { attendeeService } from './attendee-service';

export interface TicketSalePart {
    ticket_tier_id: string;
    quantity: number;
}

export class TicketsService extends BaseService<
    TicketDTO,
    TicketDocument,
    typeof TicketDocumentToDTO,
    typeof TicketDTOToTicketDocument
> {
    constructor() {
        super(TicketModel, TicketDocumentToDTO, TicketDTOToTicketDocument);
    }

    async getTicketsByUserId(userId: string): Promise<TicketDTO[]> {
        try {
            const attendees = await attendeeService.getAttendeesByUserId(userId)
            return await this.find({ attendee_id: { $in: attendees.map(attendee => attendee.id!) } })
        } catch (error) {
            console.error('Failed to get tickets by user id:', error);
            throw new ServiceError('Failed to get tickets by user id');
        }
    }

    async checkInTicket(eventId: string, ticketId: string): Promise<TicketDTO | null> {
        try {
            const ticket = await this.model.findById(toMongooseId(ticketId));
            if (!ticket)
                throw new ServiceError('Ticket not found');
            if (ticket.event_id?.toString() !== toMongooseId(eventId).toString())
                throw new ServiceError('Ticket does not belong to this event');
            if (ticket.is_checked_in)
                throw new ServiceError('Ticket is already checked in');
            if (ticket.is_void)
                throw new ServiceError('Ticket is void');
            const updatedTicket = await this.model.findByIdAndUpdate(
                toMongooseId(ticketId),
                { $set: { is_checked_in: true } },
                { new: true }
            );
            return updatedTicket ? this.toDTO(updatedTicket) : null;
        } catch (error) {
            console.error('Failed to check in ticket:', error);
            throw new ServiceError('Failed to check in ticket');
        }
    }

    async getTicketsByEvent(eventId: string): Promise<TicketDTO[]> {
        try {
            return await this.find({ event_id: toMongooseId(eventId) });
        } catch (error) {
            console.error('Failed to get tickets by event:', error);
            throw new ServiceError('Failed to get tickets by event');
        }
    }

    async getTicketCountByEventId(eventId: string): Promise<number> {
        try {
            return await this.count({ event_id: toMongooseId(eventId) });
        } catch (error) {
            console.error('Failed to get ticket count by event id:', error);
            throw new ServiceError('Failed to get ticket count by event id');
        }
    }

    async getTicketsByAttendeeAndEvent(attendeeId: string, eventId: string): Promise<TicketDTO[]> {
        try {
            return await this.find({ 
                attendee_id: toMongooseId(attendeeId),
                event_id: toMongooseId(eventId)
            });
        } catch (error) {
            console.error('Failed to get tickets by attendee and event:', error);
            throw new ServiceError('Failed to get tickets by attendee and event');
        }
    }

    async purchaseTickets(transactionId: string, ticketSales: TicketSalePart[]): Promise<TicketDTO[]> {
        try {

            const tickets = [];

            const transaction = await transactionService.getTransactionById(transactionId);
            if (!transaction) {
                throw new ServiceError('Transaction not found');
            }

            for (const sale of ticketSales) {
                tickets.push(...await this.createMany(Array.from({ length: sale.quantity }, () => ({
                    transaction_id: transactionId,
                    ticket_tier_id: sale.ticket_tier_id,
                    is_checked_in: false,
                    is_void: false,
                    attendee_id: transaction.attendee_id,
                    event_id: transaction.event_id
                }))));
            }

            return tickets;
        } catch (error) {
            console.error('Failed to purchase tickets:', error);
            throw new ServiceError('Failed to purchase tickets');
        }
    }
}

export const ticketsService = new TicketsService(); 