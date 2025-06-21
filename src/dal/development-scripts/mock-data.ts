import {
    User,
    Organization,
    Event,
    Attendee,
    UserDocument,
    OrganizationDocument,
    EventDocument,
    AttendeeDocument,
} from '../../infrastructure/mongodb/models';
import {
    OrganizationStatus,
    OrganizationDTO,
    CreateOrganizationDTO,
} from '@/dal/dto/organization.dto';
import {
    EventStatus,
    TicketTier,
    TicketTransaction,
    EventDTO,
    CreateEventDTO,
    TicketTransactionStatus,
    PaymentProvider,
    EntryTicketGroup,
} from '@/dal/dto/event.dto';
import {
    AttendeeStatus,
    AttendeeDTO,
    CreateAttendeeDTO,
} from '@/dal/dto/attendee.dto';
import {
    UserStatus,
    OrganizationRole,
    UserDTO,
    CreateUserDTO,
} from '@/dal/dto/user.dto';
import { userService } from '../services/user-service';
import { eventService } from '../services';
import { organizationRepository } from '../repositories/organization-repository';
import { connectToDatabase } from '../../infrastructure/mongodb/mongo-db-connection';
import { v4 as uuidv4 } from 'uuid';

export async function createMockData() {
    try {
        await connectToDatabase();

        await Promise.all([
            User.deleteMany({}),
            Organization.deleteMany({}),
            Event.deleteMany({}),
            Attendee.deleteMany({}),
        ]);

        console.log('Cleared existing data');

        // Create mock users (hosts)
        const users = await userService.createItems([
            {
                phone_number: '+16505564141',
                first_name: 'Brian',
                last_name: 'Hamacheck',
                email: 'brian@vent.ly',
                status: UserStatus.ACTIVE,
                organizations: [], // Will be populated after organization creation
            },
            {
                phone_number: '+16692049364',
                first_name: 'Aaron',
                last_name: 'Lee',
                email: 'aaron@vent.ly',
                status: UserStatus.ACTIVE,
                organizations: [], // Will be populated after organization creation
            },
        ] as any) as UserDocument[];
        console.log('Created mock users', users);

        // Create mock organizations
        const organizations = await organizationRepository.create({
            name: 'Vently',
            owners: [users[0].id],
            created_by_id: users[0].id,
            primary_location: {
                address: '478 Dymond Ct',
                city: 'Palo Alto',
                state: 'CA',
                zip_code: '94306',
                coordinates: {
                    latitude: 37.42857113789194,
                    longitude: -122.12865206931156,
                },
            },
            status: OrganizationStatus.ACTIVE,
        } as any) as OrganizationDocument;
        console.log('Created mock organizations', organizations);

        const userWithOrg = await userService.updateItems([{
            _id: users[0].id,
            organizations: [{
                organization_id: organizations.id,
                role: OrganizationRole.OWNER
            }]
        }]);
        console.log('Updated user with org', userWithOrg);


        // Create mock attendees
        const attendees = await Attendee.create([
            {
                phone_number: '+16505550001',
                first_name: 'John',
                last_name: 'Doe',
                email: 'john.doe@example.com',
                status: AttendeeStatus.ACTIVE,
            },
            {
                phone_number: '+16505550002',
                first_name: 'Jane',
                last_name: 'Doe',
                email: 'jane.doe@example.com',
                status: AttendeeStatus.ACTIVE,
            },
        ]) as AttendeeDocument[];
        console.log('Created mock attendees', attendees);


        // Create mock events
        const events = await eventService.createItems([
            {
                organization_id: organizations.id,
                name: 'Tech Conference 2024',
                description: 'Annual technology conference',
                event_times: {
                    start_date: new Date('2024-06-01T09:00:00Z'),
                    end_date: new Date('2024-06-03T17:00:00Z'),
                    timezone: 'America/Los_Angeles',
                },
                status: EventStatus.ACTIVE,
                geo_area_name: 'San Francisco',
                location: {
                    address: '789 Conference Center',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94105',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194,
                    },
                },
                ticket_tiers: [
                    {
                        name: 'VIP Pass',
                        description: 'Full access to all events',
                        price: 49900,
                        capacity: 100,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000,
                            timezone: 'America/Los_Angeles',
                        },
                    },
                    {
                        name: 'General Admission',
                        description: 'Standard conference access',
                        price: 19900,
                        capacity: 500,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000,
                            timezone: 'America/Los_Angeles',
                        },
                    },
                ] as TicketTier[],
                created_by_id: users[0].id,
            },
            {
                organization_id: organizations.id,
                name: 'Tech Conference 2025',
                description: 'Annual technology conference 2',
                event_times: {
                    start_date: new Date('2025-06-01T09:00:00Z'),
                    end_date: new Date('2025-06-03T17:00:00Z'),
                    timezone: 'America/Los_Angeles',
                },
                status: EventStatus.ACTIVE,
                geo_area_name: 'San Francisco',
                location: {
                    address: '789 Conference Center',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94105',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194,
                    },
                },
                ticket_tiers: [
                     {
                        name: 'VIP Pass',
                        description: 'Full access to all events',
                        price: 49900,
                        capacity: 100,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000,
                            timezone: 'America/Los_Angeles',
                        },
                    },
                    {
                        name: 'General Admission',
                        description: 'Standard conference access',
                        price: 19900,
                        capacity: 500,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000,
                            timezone: 'America/Los_Angeles',
                        },
                    },
                ] as TicketTier[],
                created_by_id: users[0].id,
            },
        ] as any) as EventDocument[];
        console.log('Created mock events', events);
        
        // Create mock ticket transactions
        const ticket_transactions: TicketTransaction[] = [
            {
                user_id: attendees[0].id,
                transaction_status: TicketTransactionStatus.SALE_COMPLETED,
                payment_provider: PaymentProvider.STRIPE,
                external_transaction_id: 'stripe_1',
                external_customer_id: 'stripe_customer_1',
                total_amount: 49900,
                total_tax: 0,
                total_fee: 0,
                purchase_date: new Date(),
                entry_ticket_groups: [{
                    ticket_tier_id: events[0].ticket_tiers![0].id,
                    ticket_tier_name: events[0].ticket_tiers![0].name,
                    price: 49900,
                    tax: 0,
                    fee: 0,
                    quantity: 1,
                    checked_in: 0,
                }]
            },
            {
                user_id: attendees[1].id,
                transaction_status: TicketTransactionStatus.SALE_COMPLETED,
                payment_provider: PaymentProvider.STRIPE,
                external_transaction_id: 'stripe_2',
                external_customer_id: 'stripe_customer_2',
                total_amount: 19900,
                total_tax: 0,
                total_fee: 0,
                purchase_date: new Date(),
                entry_ticket_groups: [{
                    ticket_tier_id: events[0].ticket_tiers![1].id,
                    ticket_tier_name: events[0].ticket_tiers![1].name,
                    price: 19900,
                    tax: 0,
                    fee: 0,
                    quantity: 1,
                    checked_in: 0,
                }]
            }
        ];

        await Event.findByIdAndUpdate(events[0].id, {
            ticket_transactions: ticket_transactions
        });

        const finalEvents = await eventService.getItems();
        console.log("finalEvents", finalEvents.map((e: EventDTO) => ({...e, ticket_transactions: e.ticket_transactions?.length})));


        console.log('All mock data created');
    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}