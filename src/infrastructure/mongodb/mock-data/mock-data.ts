import 'server-only';
import { connectToDatabase } from '../mongo-db-connection';
import { eventService, organizationService, userService, attendeeService } from '@/dal/services';
import { OrganizationStatus, StripeIntegrationStatus, type OrganizationDTO } from '@/dal/dto/organization.dto';
import { UserStatus, OrganizationRole, UserDTO } from '@/dal/dto/user.dto';
import {
    EventStatus,
    TicketingType,
    MusicGenres,
    EventDTO,
} from '@/dal/dto/event.dto';
import { ticketsService } from '@/dal/services/tickets-service';
import { AttendeeDTO, AttendeeStatus } from '@/dal/dto/attendee.dto';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import mongoose from 'mongoose';

async function dropAndRecreateIndexes() {
    try {
        // Drop existing indexes that might conflict
        if (mongoose.connection.db) {
            await mongoose.connection.db.collection('users').dropIndexes();
            await mongoose.connection.db.collection('attendees').dropIndexes();
            await mongoose.connection.db.collection('tickets').dropIndexes();
            await mongoose.connection.db.collection('events').dropIndexes();
            await mongoose.connection.db.collection('organizations').dropIndexes();
        }
        
        console.log('Dropped existing indexes');
        
        // The new indexes will be created automatically when the models are loaded
    } catch (error) {
        console.log('Error dropping indexes (this is normal if collections are empty):', error);
    }
}

export async function createMockData() {
    try {
        await connectToDatabase();
        
        // Drop and recreate indexes to fix unique constraint issues
        await dropAndRecreateIndexes();
        
        await attendeeService.clear();
        await eventService.clear();
        await ticketsService.clear();
        await userService.clear();
        await organizationService.clear();

        console.log("Cleared all collections")
        console.log(await attendeeService.findAll())
        console.log(await eventService.findAll())
        console.log(await ticketsService.findAll())
        console.log(await userService.findAll())
        console.log(await organizationService.findAll())

        // Create organization data without ID to let MongoDB generate it
        const organizationData: OrganizationDTO = {
            name: 'Vently', 
            status: OrganizationStatus.ACTIVE, 
            date_created: new Date(),
            primary_location: {
                name: 'Vently',
                address: '123 Main St',
                city: 'San Francisco',
                state: 'CA',
                zip_code: '94101',
                coordinates: {
                    latitude: 37.7749,
                    longitude: -122.4194
                }
            },
            stripe_integration_settings: {
                status: StripeIntegrationStatus.ACTIVE,
                stripe_account_id: 'acct_123456789',
            },
            logo_url: 'https://example.com/logo.png',
        };
        
        const organization = await organizationService.createOrganization(organizationData);

        const organizationData2: OrganizationDTO = {
            name: 'Vently2', 
            status: OrganizationStatus.ACTIVE, 
            date_created: new Date(),
            primary_location: {
                name: 'Vently2',
                address: '123 Main St',
                city: 'San Francisco',
                state: 'CA',
                zip_code: '94101',
                coordinates: {
                    latitude: 37.7749,
                    longitude: -122.4194
                }
            },
            stripe_integration_settings: {
                status: StripeIntegrationStatus.ACTIVE,
                stripe_account_id: 'acct_123456789',
            },
            logo_url: 'https://example.com/logo.png',
        }; 
        
        const organization2 = await organizationService.createOrganization(organizationData2);
        
        if (!organization?.id) {
            throw new Error('Failed to create organization: missing organization ID');
        }
        console.log('Created mock organization', organization);

        if (!organization2?.id) {
            throw new Error('Failed to create organization2: missing organization ID');
        }
        console.log('Created mock organization2', organization2);

        // Create mock users (hosts)
        const user = await userService.createUser({
            phone_number: '+16505564141',
            date_created: new Date(),
            first_name: 'Brian',
            last_name: 'Hamachek',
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

        const user2 = await userService.createUser({
            phone_number: '+16692049364',
            date_created: new Date(),
            first_name: 'Aaron',
            last_name: 'Lee',
            status: UserStatus.ACTIVE,
            organizations: [],
        });

        if (!user2?.id) {
            throw new Error('Failed to create user2: missing user ID');
        }
        console.log('Created mock user2', user2);

        const userByPhoneNumber = await userService.getUserByPhoneNumber(
            '+16505564141'
        )
        
        console.log("Found user by phone number", userByPhoneNumber)

        const userById= await userService.getUserById(
            user.id
        )

        console.log("Found user by id", userById)


        const events: EventDTO[] = [];

        for (let i = 0; i < 10; i++) {

            const event = await eventService.createEvent({
                geo_area_name: 'San Francisco',
                music_genres: [MusicGenres.TECHNO, MusicGenres.HOUSE],
                ticketing_type: TicketingType.FIRST_PARTY,
                third_party_ticketing_details: {
                    provider_name: 'Ticketmaster',
                    event_id: 'tm123456',
                    event_page_url: 'https://www.ticketmaster.com/event/123456789',
                    min_price: 10,
                    max_price: 100
                },
                location: {
                    name: 'San Francisco',
                    address: '123 Main St',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94101',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194
                    },

                },
                status: EventStatus.ACTIVE,
                is_event_series: false,
                is_scrapped: false,
                featured: 1 % 3 === 0,
                name: 'Mock Event ' + i,
                description: 'This is mock event number ' + i,
                event_times: {
                    start_date: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000),
                    end_date: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
                    timezone: 'America/Los_Angeles'
                },
                organization_id: organization!.id!,
                created_by_id: user!.id!,
                flyer_image_id: 'img_12345',
                web_links: ['https://example.com/event' + i]
            });

            if (!event?.id) {
                throw new Error('Failed to create event: missing event ID');
            }
            events.push(event);
            console.log('Created mock event', event);
        }

    const attendees: AttendeeDTO[] = [{
        phone_number: '+16505564141',
        first_name: 'Brian',
        last_name: 'Hamachek',
        status: AttendeeStatus.ACTIVE,
        date_created: new Date(),
        last_active: new Date(),
    },
    {
        phone_number: '+16692049364',
        first_name: 'Aaron',
        last_name: 'Lee',
        status: AttendeeStatus.ACTIVE,
        date_created: new Date(),
        last_active: new Date(),
    },
    {
        phone_number: '+16282259675',
        first_name: 'Cal',
        status: AttendeeStatus.ACTIVE,
        date_created: new Date(),
        last_active: new Date(),
    },
    {
        phone_number: '+14083388377',
        first_name: 'Gargi',
        last_name: 'Kand',
        status: AttendeeStatus.ACTIVE,
        date_created: new Date(),
        last_active: new Date(),
    },
    {
        phone_number: '+19257758626',
        first_name: 'Nicolas',
        last_name: 'Khonaysser',
        status: AttendeeStatus.ACTIVE,
        date_created: new Date(),
        last_active: new Date(),
    }]

    const allAttendees: AttendeeDTO[] = [];
    for (const attendee of attendees) {
        const createdAttendee = await attendeeService.createAttendee(attendee);
        allAttendees.push(createdAttendee);
    }

    console.log("All attendees", allAttendees)

    for (let i = 0; i < 100; i++) {
        // Ticket purchasing with stripe hasn't been implemented yet, so we'll just use fake transaction data
        const randomIndex = Math.floor(Math.random() * allAttendees.length);
        const randomEventIndex = Math.floor(Math.random() * events.length);
        const purchaser = await ticketsService.processTicketSale({
            phoneNumber: allAttendees[randomIndex]!.phone_number,
            firstName: allAttendees[randomIndex]!.first_name,
            lastName: allAttendees[randomIndex]!.last_name,
            organizationId: organization.id,
            eventId: events[randomEventIndex]!.id!,
            transactionId: '',
            transactionDate: new Date(),
        })
        
        console.log("Purchaser", purchaser)
    }

    const tickets = await ticketsService.findAll();

    console.log("Tickets", tickets)

    const checkedInTickets: TicketDTO[] = [];
    for (let i = 0; i < 10; i++) {
        const currentTicket = tickets[i];
        if (currentTicket) {
            const checkedInTicket = await ticketsService.checkInTickets(currentTicket.event_id, currentTicket.attendee_id, currentTicket.ticket_tier_id, 1);
            if (checkedInTicket) {
                checkedInTickets.push(checkedInTicket);
            }
        }
    }

    console.log("Checked in tickets", checkedInTickets)


    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}