import { BaseDTO } from './base.dto';

export interface TicketDTO extends BaseDTO {
  id: string;
  attendee_id: string;
  event_id: string;
  ticket_tier_id: string;
  transaction_id: string;
  is_checked_in: boolean;
  is_void: boolean;
}

export interface CreateTicketDTO {
  attendee_id: string;
  event_id: string;
  ticket_tier_id: string;
  transaction_id: string;
  is_checked_in: boolean;
  is_void: boolean;
}