import 'server-only';

import { connectToDatabase } from '../mongo-db-connection';
import { eventService, organizationService, userService, attendeeService } from '@/dal/services';
import { OrganizationStatus, StripeIntegrationStatus } from '@/dal/dto/organization.dto';
import { UserStatus, OrganizationRole } from '@/dal/dto/user.dto';
import { EventStatus, LineupEntryType } from '@/dal/dto/event.dto';
import { ticketsService } from '@/dal/services/tickets-service';


export async function createMockData() {
    try {
        await connectToDatabase();
        await attendeeService.clear();
        await eventService.clear();
        await organizationService.clear();
        await userService.clear();
        await ticketsService.clear();

        const organization = await organizationService.createOrganization({
            name: 'Vently', 
            status: OrganizationStatus.ACTIVE, 
            primary_location: {
                address: '123 Main St',
                city: 'San Francisco',
                state: 'CA',
                zip_code: '94101',
                coordinates: {
                    latitude: 37.7749,
                    longitude: -122.4194
                },
            },
            stripe_integration_settings: {
                status: StripeIntegrationStatus.ACTIVE,
                stripe_account_id: 'acct_123456789',
            }
        });
        
        if (!organization?.id) {
            throw new Error('Failed to create organization: missing organization ID');
        }
        console.log('Created mock organization', organization);

        // Create mock users (hosts)
        const user = await userService.createUser({
            phone_number: '+16505564141',
            first_name: 'Brian',
            last_name: 'Hamachek',
            email: 'brian@hamachek.com',
            status: UserStatus.ACTIVE,
            organizations: [{
                organization_id: organization.id,
                role: OrganizationRole.OWNER
            }]
        });
        
        if (!user?.id) {
            throw new Error('Failed to create user: missing user ID');
        }
        console.log('Created mock user', user);

        const userByPhoneNumber = await userService.getUserByPhoneNumber(
            '+16505564141'
        )
        
        console.log("Found user by phone number", userByPhoneNumber)

        const userById= await userService.getUserById(
            user.id
        )

        console.log("Found user by id", userById)

        const updatedUser= await userService.updateUser(
            user.id,
            {
                first_name: 'Brian',
                last_name: 'Hamachek',
                email: 'brian@vently.com',
                status: UserStatus.ACTIVE,
                organizations: [{
                    organization_id: organization.id,
                    role: OrganizationRole.OWNER
                }]
            }
        )

        console.log("Updated user", updatedUser)

        const updatedUserOrganizationRole = await userService.updateOrganizationRole(
            user.id,
            organization.id,
            OrganizationRole.ADMIN
        )

        console.log("Updated user organization role", updatedUserOrganizationRole)

        const userOrganizations = await userService.getUserOrganizations(
            user.id
        )

        console.log("User organizations", userOrganizations)


        
        if (!organization.id) {
            throw new Error('Organization ID is missing');
        }
        if (!user.id) {
            throw new Error('User ID is missing');
        }

        const event = await eventService.createEvent({
            geo_area_name: 'San Francisco',
            third_party_ticketing_details: {
                provider_name: 'Ticketmaster',
                event_page_url: 'https://www.ticketmaster.com/event/123456789',
                min_price: 10,
                max_price: 100
            },
            location: {
                address: '123 Main St',
                city: 'San Francisco',
                state: 'CA',
                zip_code: '94101',
                coordinates: {
                    latitude: 37.7749,
                    longitude: -122.4194
                }
            },
            status: EventStatus.ACTIVE,
            is_event_series: false,
            is_scrapped: false,
            name: 'Mock Event',
            description: 'This is a mock event',
            event_times: {
                start_date: new Date(),
                end_date: new Date(new Date().getTime() + 60 * 60 * 1000),
                timezone: 'America/Los_Angeles'
            },
            organization_id: organization.id,
            created_by_id: user.id
        });
        
        if (!event?.id) {
            throw new Error('Failed to create event: missing event ID');
        }
        console.log('Created mock event', event);

        if (!organization.id) {
            throw new Error('Organization ID is missing');
        }
        const organizationEvents = await eventService.getOrganizationEvents(
            organization.id
        )
        
        console.log("Organization events", organizationEvents)

        if (!event.id) {
            throw new Error('Event ID is missing');
        }
        const rsvpCount = await eventService.getRsvpCount(
            event.id
        )

        console.log("RSVP count", rsvpCount)
        


        if (!event.id) {
            throw new Error('Event ID is missing');
        }
        const calculatedRevenue = await eventService.calculateEventRevenue(event.id)

        console.log('Calculated revenue', calculatedRevenue)

        if (!event.id) {
            throw new Error('Event ID is missing');
        }

        // First get the current event to preserve required fields
        const currentEvent = await eventService.getEventById(event.id);
        if (!currentEvent) {
            throw new Error('Failed to fetch current event data');
        }

        // Create a new object with only the fields we want to update
        const updateData = {
            // Update these fields
            name: 'Updated Mock Event',
            description: 'This is an updated mock event',
            
            // Preserve all required fields
            event_times: currentEvent.event_times,
            third_party_ticketing_details: currentEvent.third_party_ticketing_details,
            status: currentEvent.status,
            geo_area_name: currentEvent.geo_area_name,
            location: currentEvent.location,
            is_event_series: currentEvent.is_event_series,
            is_scrapped: currentEvent.is_scrapped
        };


        const eventUpdate = await eventService.updateEvent(event.id, updateData)

        console.log('Updated mock event', eventUpdate)

        if (!event.id) {
            throw new Error('Event ID is missing');
        }
        const promoCode = await eventService.addPromoCode(
            event.id,
            {
                id: '1',
                code: 'MOCKCODE',
                discount_type: 'percentage',
                discount_value: 10,
                max_uses: 10,
                uses: 0,
            }
        )

        console.log('Created mock promo code', promoCode);

        const ticketTierId = '123e4567-e89b-12d3-a456-426614174000';
        const transactionId = '223e4567-e89b-12d3-a456-426614174001';

        if (!event.id) {
            throw new Error('Event ID is missing');
        }
        const ticketTier = await eventService.addTicketTier(
            event.id,
            {
                id: ticketTierId,
                name: 'Mock Ticket Tier',
                price: 10,
                capacity: 10,
                description: 'This is a mock ticket tier',
                number_remaining: 10,
                sold: 0,
                sales_window: {
                   date: new Date(),
                   duration: 7 * 24 * 60 * 60 * 1000,
                   timezone: 'America/Los_Angeles'
                }
            }
        )

        console.log('Created mock ticket tier', ticketTier);

        if (!event.id) {
            throw new Error('Event ID is missing');
        }
        const lineupEntry = await eventService.addLineupEntry(
            event.id,
            {
                id: '1',
                name: 'Mock Lineup Entry',
                lineup_type: LineupEntryType.ARTIST,
            }
        )

        console.log('Created mock lineup entry', lineupEntry);

        if (!organization.id) {
            throw new Error('Organization ID is missing');
        }
        if (!event.id) {
            throw new Error('Event ID is missing');
        }
        if (!ticketTierId) {
            throw new Error('Ticket tier ID is missing');
        }
        if (!transactionId) {
            throw new Error('Transaction ID is missing');
        }

        const sale = await ticketsService.processTicketSale(
            {
                phoneNumber: '+16505564141',
                firstName: 'Brian',
                lastName: 'Hamachek',
                organizationId: organization.id,
                eventId: event.id,
                ticketTierId: ticketTierId,
                transactionId: transactionId,
                transactionDate: new Date(),
                smsOptIn: false,
                emailOptIn: false,
                pushOptIn: false
            }
        )
        
        if (!sale?.id) {
            throw new Error('Failed to process ticket sale: missing sale ID');
        }

        console.log('Created mock ticket sale', sale);

        if(sale) {
            console.log('Attempting to check in ticket for attendee:', sale.id, 'event:', event.id, 'ticketTier:', ticketTierId);
            
            // First, verify the attendee exists and has tickets
            console.log('Looking up tickets for attendee:', sale.id, 'event:', event.id);
            const attendeeTickets = await ticketsService.getTicketsByAttendeeAndEvent(sale.id, event.id);
            console.log('Found tickets for attendee:', JSON.stringify(attendeeTickets, null, 2));
            
            if (!attendeeTickets || attendeeTickets.length === 0) {
                console.error('No tickets found for attendee:', sale.id, 'in event:', event.id);
                // Try to create a ticket if none exists
                console.log('Attempting to create a new ticket...');
                try {
                    const newTicket = await ticketsService.processTicketSale({
                        phoneNumber: '+16505564141',
                        firstName: 'Brian',
                        lastName: 'Hamachek',
                        organizationId: organization.id,
                        eventId: event.id,
                        ticketTierId: ticketTierId,
                        transactionId: transactionId,
                        transactionDate: new Date(),
                        smsOptIn: false,
                        emailOptIn: false,
                        pushOptIn: false
                    });
                    console.log('Successfully created new ticket:', newTicket);
                } catch (ticketError) {
                    console.error('Failed to create ticket:', ticketError);
                    throw ticketError;
                }
            }
            
            try {
                if (!event.id) {
                    throw new Error('Event ID is missing');
                }
                const checkIn = await ticketsService.checkInTickets(
                    event.id,
                    sale.id,  // This should be the attendee ID
                    ticketTierId,  // Use the ticketTierId constant we defined
                    1
                );
                console.log('Successfully checked in mock ticket:', checkIn);
            } catch (checkInError) {
                console.error('Error during check-in:', {
                    error: checkInError,
                    eventId: event.id,
                    attendeeId: sale.id,
                    ticketTierId: ticketTierId
                });
                throw checkInError;
            }
        }


    
    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}