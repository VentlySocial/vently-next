import { TicketTier } from "./event.dto";

export interface TicketCheckoutItem {
    ticket_tier: TicketTier;
    quantity: number;
  }