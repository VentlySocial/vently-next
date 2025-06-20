import { communityService, hostService, eventService, ticketSaleService, userService } from "../services/index.ts";
import { connectToDatabase } from "../../infrastructure/mongodb/mongo-db-connection";


export async function testServices() {
    try {
        await connectToDatabase();
        console.log('Connected to database');

        const communities = await communityService.getItems();
        console.log('Communities:', communities);

        const hosts = await hostService.getItems();
        console.log('Hosts:', hosts);

        const events = await eventService.getItems();
        console.log('Events:', events);

        const ticketSales = await ticketSaleService.getItems();
        console.log('Ticket Sales:', ticketSales);

        const users = await userService.getItems();
        console.log('Users:', users);

        const updatedCommunities = await communityService.updateItems([{
            id: communities[0].id,
            admins: [...communities[0].admins, users[1].id]
        }]);
        console.log('Updated Communities:', updatedCommunities);
        
    } catch (error) {
        console.error('Error testing services:', error);
        throw error;
    }
}