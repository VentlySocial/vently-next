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

        const organization = await organizationService.createOrganization({name: 'Vently', status: OrganizationStatus.ACTIVE, primary_location: {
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
    }});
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


        
        const event = await eventService.createEvent({
            id: '1',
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
        console.log('Created mock event', event);

        const organizationEvents = await eventService.getOrganizationEvents(
            organization.id
        )
        
        console.log("Organization events", organizationEvents)

        const rsvpCount = await eventService.getRsvpCount(
            event.id
        )

        console.log("RSVP count", rsvpCount)
        


        const calculatedRevenue = await eventService.calculateEventRevenue(event.id)

        console.log('Calculated revenue', calculatedRevenue)

        const updatedEvent = await eventService.updateEvent(
            event.id,
            {
                name: 'Mock Event 2',
                description: 'This is a mock event 2',
            }
        )

        console.log('Updated mock event', updatedEvent)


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
                    duration: 60,
                    timezone: 'America/Los_Angeles'
                }
            }
        )

        console.log('Created mock ticket tier', ticketTier);

        const lineupEntry = await eventService.addLineupEntry(
            event.id,
            {
                id: '1',
                name: 'Mock Lineup Entry',
                lineup_type: LineupEntryType.ARTIST,
            }
        )

        console.log('Created mock lineup entry', lineupEntry);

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