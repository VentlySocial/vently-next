import { CommunityService } from './services/community-service';
import { UserService } from './services/user-service';
import { TicketSaleService } from './services/ticket-sale-service';
import { EventService } from './services/event-service';
import { HostService } from './services/host-service';

export const communityService = new CommunityService();
export const hostService = new HostService();
export const eventService = new EventService();
export const userService = new UserService();
export const ticketSaleService = new TicketSaleService();