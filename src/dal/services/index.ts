import { EventService } from './event-service';
import { OrganizationService } from './organization-service';
import { TicketSaleService } from './ticket-sale-service';
import { UserService } from './user-service';

export const eventService = new EventService();
export const organizationService = new OrganizationService();
export const userService = new UserService();
export const ticketSaleService = new TicketSaleService();