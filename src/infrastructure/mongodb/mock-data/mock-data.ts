import 'server-only';

import { connectToDatabase } from '../mongo-db-connection';
import { organizationService, userService } from '@/dal/services';
import { OrganizationStatus } from '@/dal/dto/organization.dto';
import { UserStatus, OrganizationRole } from '@/dal/dto/user.dto';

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

        console.log('All mock data created');
    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}