import { BaseService, ServiceError } from './base-service';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { TicketDocument, Ticket, TicketDocumentToDTO, TicketDTOToTicketDocument } from '@/infrastructure/mongodb/models/tickets';
import { TicketsRepository, ticketsRepository } from '../repositories/tickets-repository';
import { attendeeService } from '.';
import { AttendeeDTO, AttendeeStatus, CreateAttendeeDTO } from '../dto/attendee.dto';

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

  async checkInTickets(eventId: string, attendeeId: string, ticketTierId: string, checkInCount: number): Promise<TicketDTO | null> {
    return this.repository.checkInTickets(eventId, attendeeId, ticketTierId, checkInCount);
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
                  pushOptIn = false
              } = params;
  
              // Check if attendee exists
              const existingAttendee = await attendeeService.getAttendeeByPhoneNumber(phoneNumber);
              const now = new Date();
              
              if (existingAttendee) {
                  const existingRelationship = existingAttendee?.organization_relationships?.find(
                      rel => rel.organization_id === organizationId
                  );
  
                  if(existingRelationship){
                      return await attendeeService.updateAttendeeOrganizationRelationship(
                          existingAttendee.id,
                          organizationId,
                          {
                              sms_opt_in: smsOptIn,
                              email_opt_in: emailOptIn,
                              push_opt_in: pushOptIn,
                            
                          
                          }
                      ) || existingAttendee; // Fallback to existing if update fails
                  } else {
                      return await attendeeService.createAttendeeOrganizationRelationship(
                          existingAttendee.id,
                          organizationId,
                          {
                              sms_opt_in: smsOptIn,
                              email_opt_in: emailOptIn,
                              push_opt_in: pushOptIn,
   
                          }
                      ) || existingAttendee; // Fallback to existing if update fails
                  }
                  // Update existing attendee with new transaction
                
              } else {
                  // Create new attendee
                  const newAttendee: CreateAttendeeDTO= {
                      phone_number: phoneNumber,
                      first_name: firstName,
                      last_name: lastName,
                      status: AttendeeStatus.ACTIVE,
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
                      // Set default status if not provided
                      const dataWithDefaults: CreateAttendeeDTO = {
                          ...newAttendee,
                          status: newAttendee.status || AttendeeStatus.NEWLY_CREATED,
                      };
                      return await attendeeService.createAttendee(dataWithDefaults);
                  } catch (error) {
                      throw new ServiceError('Failed to create attendee');
                  }
              }
          } catch (error) {
              if (error instanceof ServiceError) {
                  throw error;
              }
              throw new ServiceError('Failed to process ticket sale');
          }
      }

}

export const ticketsService = new TicketsService(); 