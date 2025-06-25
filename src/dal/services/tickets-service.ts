import { BaseService, ServiceError } from './base-service';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { TicketDocument, TicketModel, TicketDocumentToDTO, TicketDTOToTicketDocument } from '@/infrastructure/mongodb/models/tickets';
import { TicketsRepository, ticketsRepository } from '../repositories/tickets-repository';
import { attendeeService } from './attendee-service';
import { AttendeeDTO, AttendeeStatus } from '../dto/attendee.dto';

export class TicketsService extends BaseService<
  TicketDTO,
  TicketDocument,
  typeof TicketDocumentToDTO,
  typeof TicketDTOToTicketDocument,
  TicketsRepository
> {
  constructor() {
    super(TicketModel, ticketsRepository, TicketDocumentToDTO, TicketDTOToTicketDocument);
  }

  async checkInTickets(eventId: string, attendeeId: string, ticketTierId: string, checkInCount: number): Promise<TicketDTO | null> {
    return this.repository.checkInTickets(eventId, attendeeId, ticketTierId, checkInCount);
  }


  async getTicketsByEvent(eventId: string): Promise<TicketDTO[]> {
    return this.repository.getTicketsByEvent(eventId);
  }

  async getTicketsByAttendeeAndEvent(attendeeId: string, eventId: string): Promise<TicketDTO[]> {
    return this.repository.getTicketsByAttendeeAndEvent(attendeeId, eventId);
  }

      async processTicketSale(params: {
          phoneNumber: string;
          firstName: string;
          lastName?: string;
          organizationId: string;
          eventId: string;
          transactionId: string;
          transactionDate: Date;
          smsOptIn?: boolean;
          emailOptIn?: boolean;
          pushOptIn?: boolean;
          ticketTierId?: string; // Added ticketTierId to params
      }): Promise<AttendeeDTO | null> {
          try {
              const {
                  phoneNumber,
                  firstName,
                  lastName,
                  organizationId,
                  eventId,
                  transactionId,
                  transactionDate,
                  smsOptIn = false,
                  emailOptIn = false,
                  pushOptIn = false,
                  ticketTierId = '1' // Default to '1' if not provided for backward compatibility
              } = params;
  
              // Check if attendee exists
              const existingAttendee = await attendeeService.getAttendeeByPhoneNumber(phoneNumber);
              const now = new Date();
              let attendee: AttendeeDTO;
              
              if (existingAttendee) {
                  const existingRelationship = existingAttendee?.organization_relationships?.find(
                      rel => rel.organization_id === organizationId
                  );
  
                  if(existingRelationship){
                      attendee = await attendeeService.updateAttendeeOrganizationRelationship(
                          existingAttendee.id!,
                          organizationId,
                          {
                              sms_opt_in: smsOptIn,
                              email_opt_in: emailOptIn,
                              push_opt_in: pushOptIn,
                          }
                      ) || existingAttendee;
                  } else {
                      attendee = await attendeeService.createAttendeeOrganizationRelationship(
                          existingAttendee.id!,
                          organizationId,
                          {
                              sms_opt_in: smsOptIn,
                              email_opt_in: emailOptIn,
                              push_opt_in: pushOptIn,
                          }
                      ) || existingAttendee;
                  }
              } else {
                  // Create new attendee
                  const newAttendee: AttendeeDTO = {
                      phone_number: phoneNumber,
                      first_name: firstName,
                      last_name: lastName,
                      status: AttendeeStatus.ACTIVE,
                      date_created: now,
                      last_active: now,
                      organization_relationships: [{
                          organization_id: organizationId,
                          sms_opt_in: smsOptIn,
                          email_opt_in: emailOptIn,
                          push_opt_in: pushOptIn,
                          first_activity_date: now,
                          event_transactions: [{
                              event_id: eventId,
                              transaction_id: transactionId,
                              transaction_date: transactionDate
                          }]
                      }]
                  };
                  
                  try {
                      const dataWithDefaults: AttendeeDTO = {
                          ...newAttendee,
                          status: newAttendee.status || AttendeeStatus.NEWLY_CREATED,
                      };
                      attendee = await attendeeService.createAttendee(dataWithDefaults);
                  } catch {
                      throw new ServiceError('Failed to create attendee');
                  }
              }

              // Create a ticket for this sale
              if (attendee && attendee.id) {
                  console.log('Creating ticket with data:', {
                      attendee_id: attendee.id,
                      event_id: eventId,
                      ticket_tier_id: ticketTierId,
                      transaction_id: transactionId
                  });
                  
                  const ticketData = {
                      attendee_id: attendee.id,
                      event_id: eventId,
                      ticket_tier_id: ticketTierId,
                      transaction_id: transactionId,
                      is_checked_in: false,
                      is_void: false
                  };
                  
                  try {
                      const createdTicket = await this.repository.create(ticketData);
                      console.log('Successfully created ticket:', createdTicket);
                      return attendee;
                  } catch (error: unknown) {
                      const ticketError = error as Error;
                      console.error('Failed to create ticket:', ticketError);
                      throw new ServiceError(`Failed to create ticket for sale: ${ticketError.message}`);
                  }
              } else {
                  console.error('Cannot create ticket: Missing attendee or attendee ID');
                  throw new ServiceError('Cannot create ticket: Missing attendee information');
              }

              return attendee;
          } catch (error) {
              if (error instanceof ServiceError) {
                  throw error;
              }
              throw new ServiceError('Failed to process ticket sale');
          }
      }

}

export const ticketsService = new TicketsService(); 