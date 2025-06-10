import { CommunityService } from './community-service';
import { UserService } from './user-service';
import { TicketSaleService } from './ticket-sale-service';
import { EventService } from './event-service';
import { HostService } from './host-service';

export const communityService = new CommunityService();
export const hostService = new HostService();
export const eventService = new EventService();
export const userService = new UserService();
export const ticketSaleService = new TicketSaleService();