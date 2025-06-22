import 'server-only';

import { connectToDatabase } from '../mongo-db-connection';
import { eventService, organizationService, ticketSaleService, userService } from '@/dal/services';
import { OrganizationStatus } from '@/dal/dto/organization.dto';
import { UserStatus, OrganizationRole } from '@/dal/dto/user.dto';
import { EventStatus } from '@/dal/dto/event.dto';
import { TicketSaleService } from '@/dal/services/ticket-sale-service';
import { PaymentMethod } from '@/dal/dto/ticket-sale.dto';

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

        const ticketSale = await ticketSaleService.createTicketSale({
            event_id: event.id,
            buyer_id: user.id,
            items: [{
                ticket_tier_id: '1',
                quantity: 1,
                unit_price: 10,
            }],
            payment_method: PaymentMethod.CREDIT_CARD,
            payment_reference: `PAY-${Date.now()}`,
            metadata: {}
        });
        console.log('Created mock ticket sale', ticketSale);
        console.log('Created mock event', event);
        console.log('All mock data created');
    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}