import 'server-only'

import { EventService } from './event-service';
import { OrganizationService } from './organization-service';
import { UserService } from './user-service';
import { AttendeeService } from './attendee-service';
import { TicketsService } from './tickets-service';
import { AdLandingPageService } from './ad-landing-page-service';

export const eventService = new EventService();
export const organizationService = new OrganizationService();
export const userService = new UserService();
export const attendeeService = new AttendeeService();
export const ticketsService = new TicketsService();
export const adLandingPageService = new AdLandingPageService();