import 'server-only';
import { connectToDatabase } from '../mongo-db-connection';
import { eventService, organizationService, userService, attendeeService } from '@/dal/services';
import { OrganizationStatus, StripeIntegrationStatus, type OrganizationDTO } from '@/dal/dto/organization.dto';
import { UserStatus, OrganizationRole, ProfileVisibility } from '@/dal/dto/user.dto';
import {
    EventStatus,
    TicketingType,
    MusicGenres,
    EventDTO,
} from '@/dal/dto/event.dto';
import { ticketsService } from '@/dal/services/tickets-service';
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
            username: 'vently',
            status: OrganizationStatus.ACTIVE, 
            date_created: new Date(),
            bio: 'Vently is a platform for creating and managing events.',
            cover_image_id: 'cover_12345',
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
            username: 'vently2',
            status: OrganizationStatus.ACTIVE, 
            date_created: new Date(),
            bio: 'Vently2 is another organization for testing purposes.',
            cover_image_id: 'cover_67890',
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
            }],
            profile_visibility: ProfileVisibility.PRIVATE,
            has_logged_in: true,
            notify_of_nearby_plans: true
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
            profile_visibility: ProfileVisibility.PRIVATE,
            has_logged_in: true,
            notify_of_nearby_plans: true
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
                    start_date: new Date(),
                    end_date: new Date(),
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
        
    

    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}