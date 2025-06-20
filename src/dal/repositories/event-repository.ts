import { Event, EventDocument } from '@/infrastructure/mongodb/models/event';
import { BaseRepository } from './base-repository';
import { EventDTO, UpdateEventDTO } from '@/dal/dto/event.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { EventDocumentToDTO } from '@/infrastructure/mongodb/models/event';

export class EventRepository extends BaseRepository<EventDocument, EventDTO, UpdateEventDTO, typeof EventDocumentToDTO> {
    constructor() {
        super(Event, EventDocumentToDTO);
    }

    //READ OPERATIONS
    /**
     * Find events by community
     * @param communityId - The ID of the community to find events by
     * @returns The events found
     */
    async findByCommunity(communityId: string): Promise<EventDTO[]> {
        await this.ensureConnection();
        const query = { community_id: toMongooseId(communityId) };
        return this.find(query);
    }

    /**
     * Find events by searching name and description
     * @param searchText - The text to search for in name and description
     * @param communityId - The optional ID of the community to find the event by
     * @returns The events found
     */
    async findByNameOrDescription(searchText: string, communityId?: string): Promise<EventDTO[]> {
        await this.ensureConnection();
        
        // Create the base query with regex search on both name and description
        const textSearchQuery = {
            $or: [
                { name: { $regex: searchText, $options: 'i' } },
                { description: { $regex: searchText, $options: 'i' } }
            ]
        };
        
        // Add community filter if provided
        const query = communityId 
            ? { ...textSearchQuery, community_id: toMongooseId(communityId) }
            : textSearchQuery;
        
        return this.find(query);
    }

}

// Export a singleton instance
export const eventRepository = new EventRepository(); 