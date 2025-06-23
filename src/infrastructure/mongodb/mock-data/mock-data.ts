import 'server-only';

import { connectToDatabase } from '../mongo-db-connection';
import { eventService, organizationService, userService, attendeeService } from '@/dal/services';
import { OrganizationStatus } from '@/dal/dto/organization.dto';
import { UserStatus, OrganizationRole } from '@/dal/dto/user.dto';
import { EventStatus } from '@/dal/dto/event.dto';

export async function createMockData() {
    try {
        await connectToDatabase();

        const organization = await organizationService.createOrganization({name: 'Vently', status: OrganizationStatus.ACTIVE, primary_location: {
            address: '123 Main St',
            city: 'San Francisco',
            state: 'CA',
            zip_code: '94101',
            coordinates: {
                latitude: 37.7749,
                longitude: -122.4194
            }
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

        // Create a mock attendee using processTicketSale
        const attendee = await attendeeService.processTicketSale({
            phoneNumber: '+16505564141',
            firstName: 'Brian',
            lastName: 'Hamachek',
            organizationId: organization.id,
            eventId: event.id,
            transactionId: 'txn_123456789',
            transactionDate: new Date(),
            smsOptIn: true,
            emailOptIn: true,
            pushOptIn: true
        });
        console.log('Created mock attendee', attendee);

        console.log('All mock data created');
    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}