import mongoose from 'mongoose';
import { connectToDatabase } from '../../infrastructure/mongodb/mongo-db-connection';
import { BaseDTO } from '@/dal/dto/base.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';

export type SearchSortSpecification = {
    [key: string]: 1 | -1 | { $meta: string };
}

export abstract class BaseRepository<
    T extends mongoose.Document, 
    B extends BaseDTO,
    F extends (doc: T) => B,
    D extends (dto: Partial<B>) => Partial<T>
> {
    protected model: mongoose.Model<T>;
    protected toDTO: F;
    protected toDocument: D;
    /**
     * Constructor for the BaseRepository class
     * @param model - The model to use for the repository
     */
    constructor(model: mongoose.Model<T>, toDTO: F, toDocument: D) {
        this.model = model;
        this.toDTO = toDTO;
        this.toDocument = toDocument;
    }
    
    /**
     * Ensures database connection before performing operations
     */
    protected async ensureConnection(): Promise<void> {
        await connectToDatabase();
    }

    /**
     * Create a new document
     * @param data - The data to create the document with
     * @returns The created document
     * @throws Error if validation fails or database operation fails
     */
    async create(data: Partial<B>): Promise<B> {
        await this.ensureConnection();
        const document = new this.model(this.toDocument(data));
        return this.toDTO(await document.save());
    }

    /**
     * Create multiple documents in a single operation
     * @param dataArray - Array of data to create documents with
     * @returns The created documents
     */
        async createMany(dataArray: B[]): Promise<B[]> {
        await this.ensureConnection();
        const documents = dataArray.map(data => new this.model(this.toDocument(data)));
        return (await this.model.insertMany(documents)).map(doc => this.toDTO(doc));
    }

    /**
     * Find a document by ID
     * @param id - The ID of the document to find
     * @returns The document found
     */
    async findById(id: string): Promise<B | null> {
        await this.ensureConnection();
        const doc = await this.model.findById(toMongooseId(id));
        return doc ? this.toDTO(doc) : null;
    }

    /**
     * Find multiple documents by ID
     */
    async findByIds(ids: string[]): Promise<B[]> {
        await this.ensureConnection();
        // If ids array is empty, return empty array immediately to avoid unnecessary query
        if (ids.length === 0) return [];
        const docs = await this.model.find({_id: {$in: ids.map(id => toMongooseId(id))}});
        return docs.map(doc => this.toDTO(doc));
    }

    /**
     * Find documents by a query
     * @param query - The query to find the documents with
     * @param options - The options to find the documents with
     * @returns The documents found
     */
    async find(
        query: mongoose.FilterQuery<T> = {}, 
        options: mongoose.QueryOptions = {}, 
        sort: SearchSortSpecification = {}
    ): Promise<B[]> {
        await this.ensureConnection();
        const docs = await this.model.find(query, null, options).sort(sort);
        return docs.map(doc => this.toDTO(doc));
    }

    /**
     * Find a single document by query
     * @param query - The query to find the document with
     * @returns The document found
     */
    async findOne(query: mongoose.FilterQuery<T> = {}): Promise<B | null> {
        await this.ensureConnection();
        const doc = await this.model.findOne(query);
        return doc ? this.toDTO(doc) : null;
    }

    /**
     * Find a single document by query and update
     * @param query - The query to find the document with
     * @param update - The update to apply
     * @returns The updated document
     */
    async findOneAndUpdate(query: mongoose.FilterQuery<T>, update: mongoose.UpdateQuery<T>): Promise<B | null> {
        await this.ensureConnection();
        const doc = await this.model.findOneAndUpdate(query, update, {
            new: true
        });
        return doc ? this.toDTO(doc) : null;
    }

    /**
     * Find documents with pagination
     * @param query - The query to find the documents with
     * @param page - The page number (1-based)
     * @param limit - The number of documents per page
     * @param sort - The sort criteria
     * @returns Object containing documents and pagination metadata
     */
    async findPaginated(query: mongoose.FilterQuery<T> = {}, page: number = 1, limit: number = 10, sort: SearchSortSpecification = {}): Promise<{
        data: B[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        }
    }> {
        await this.ensureConnection();
        
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.model.find(query).sort(sort).skip(skip).limit(limit),
            this.model.countDocuments(query)
        ]);
        
        return {
            data: data.map(doc => this.toDTO(doc)),
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        };
    }

    /**
     * Find a document by name
     * @param name - The name of the document to find
     * @returns The document found
     */
    async findByName(query: mongoose.FilterQuery<T>, name: string): Promise<B[]> {
        await this.ensureConnection();
        return this.find(
            { ...query, $text: { $search: name } },
            {},
            { score: { $meta: "textScore" } }
        );
    }

    /**
     * Delete a document by ID
     * @param id - The ID of the document to delete
     * @returns The deleted document
     */
    async deleteById(id: string): Promise<B | null> {
        await this.ensureConnection();
        const doc = await this.model.findByIdAndDelete(toMongooseId(id));
        return doc ? this.toDTO(doc) : null;
    }

    /**
     * Delete multiple documents matching a query
     * @param query - The query to match documents to delete
     * @returns The number of documents deleted
     */
    async deleteMany(query: mongoose.FilterQuery<T> = {}): Promise<number> {
        await this.ensureConnection();
        const result = await this.model.deleteMany(query);
        return result.deletedCount || 0;
    }

    /**
     * Count documents matching a query
     * @param query - The query to count the documents with
     * @returns The number of documents matching the query
     */
    async count(query: mongoose.FilterQuery<T> = {}): Promise<number> {
        await this.ensureConnection();
        return this.model.countDocuments(query);
    }

    /**
     * Find out if a document exists by id
     * @param id - The ID of the document to check
     * @returns True if the document exists, false otherwise
     */
    async missingIds(ids: string[]): Promise<string[]> {
        await this.ensureConnection();
        // If ids array is empty, return empty array immediately
        if (ids.length === 0) return [];
        
        // Find all existing documents with these IDs in a single query
        const existingDocs = await this.model.find({ _id: { $in: ids.map(id => toMongooseId(id)) } }, { _id: 1 }).lean();
        
        // Create a Set of existing IDs for O(1) lookup
        const existingIdsSet = new Set(existingDocs.map(doc => doc._id!.toString()));
        
        // Check if any IDs are missing
        const missingIds = ids.filter(id => !existingIdsSet.has(id.toString()));

        return missingIds;
    }

    /**
     * Update a document by ID
     * @param id - The ID of the document to update
     * @param data - The data to update the document with
     * @returns The updated document or null if not found
     */
    async update(id: string, data: Partial<B>): Promise<B | null> {
        await this.ensureConnection();
        
        // Create a type that represents a clean update object
        type CleanableValue = 
            | string 
            | number 
            | boolean 
            | null 
            | undefined 
            | Date
            | { [key: string]: CleanableValue }
            | CleanableValue[];
            
        // Helper function to clean the update object
        const cleanUpdate = (obj: unknown): CleanableValue | undefined => {
            if (obj === null || obj === undefined) {
                return undefined;
            }
            
            // Handle primitive types
            if (typeof obj !== 'object') {
                return obj as CleanableValue;
            }
            
            // Handle Date objects
            if (obj instanceof Date) {
                return new Date(obj);
            }
            
            // Handle arrays
            if (Array.isArray(obj)) {
                return obj.map(cleanUpdate).filter((x): x is CleanableValue => x !== undefined);
            }
            
            // Handle plain objects
            const result: { [key: string]: CleanableValue } = {};
            for (const [key, value] of Object.entries(obj)) {
                // Skip _id and id fields at any level
                if (key === '_id' || key === 'id') continue;
                
                const cleanedValue = cleanUpdate(value);
                if (cleanedValue !== undefined) {
                    result[key] = cleanedValue;
                }
            }
            
            return Object.keys(result).length > 0 ? result : undefined;
        };
        
        const cleanData = cleanUpdate(data);
        if (!cleanData) {
            return null;
        }
        
        // Use findOneAndUpdate with a direct update operation
        const doc = await this.model.findOneAndUpdate(
            { _id: toMongooseId(id) },
            { $set: cleanData as mongoose.UpdateQuery<T> },
            { 
                new: true, 
                runValidators: true,
                returnDocument: 'after' as const
            }
        );
        
        return doc ? this.toDTO(doc) : null;
    }

    async clear(): Promise<void> {
        await this.ensureConnection();
        await this.model.deleteMany({});
    }
} 