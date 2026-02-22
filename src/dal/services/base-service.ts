import 'server-only'

import mongoose, { Document, HydratedDocument, Model, UpdateQuery } from 'mongoose';
import { connectToDatabase } from '../../infrastructure/mongodb/mongo-db-connection';
import { BaseDTO } from '../dto/base.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';

// Mongoose 9+: FilterQuery/QueryOptions are not exported. Use permissive filter type
// (Parameters<> from Model overloads can resolve to Query type from wrong overload)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FilterQuery<T> = Record<string, any>;
type QueryOptions = NonNullable<Parameters<Model<unknown>['find']>[2]>;

export type SearchSortSpecification = {
    [key: string]: 1 | -1 | { $meta: string };
}

// Define service error types
export class ServiceError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ServiceError';
    }
}
    
export class NotFoundError extends ServiceError {
    constructor(entityName: string, id: string) {
        super(`${entityName} with id ${id} not found`);
        this.name = 'NotFoundError';
    }
}

export class ValidationError extends ServiceError {
    constructor(message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}

export abstract class BaseService<
    B extends BaseDTO,
    T extends Document,
    F extends (doc: T) => B,
    D extends (dto: B) => HydratedDocument<T>
> {
    protected model: Model<T>;
    protected toDTO: F;
    protected toDocument: D;

    constructor(model: Model<T>, toDTO: F, toDocument: D) {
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
     * Find all documents
     * @returns All documents
     */
    async findAll(): Promise<B[]> {
        await this.ensureConnection();
        const docs = await this.model.find({});
        return docs.map(doc => this.toDTO(doc));
    }

    async findAllRaw(): Promise<Document[]> {
        await this.ensureConnection();
        const docs = await this.model.find({});
        return docs;
    }

    /**
     * Create a new document
     * @param data - The data to create the document with
     * @returns The created document
     * @throws Error if validation fails or database operation fails
     */
    async create(data: B): Promise<B> {
        await this.ensureConnection();
        const document = this.toDocument(data);
        document.validateSync();
        const savedDocument = await document.save();
        return this.toDTO(savedDocument);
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
     * Find the first document sorted by created date
     * @returns The first document sorted by created date
     */
    async findFirstByCreatedDate(): Promise<B | null> {
        await this.ensureConnection();
        const doc = await this.model.findOne({}).sort({ createdAt: 1 });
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
        query: FilterQuery<T> = {}, 
        options: QueryOptions = {}, 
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
    async findOne(query: FilterQuery<T> = {}): Promise<B | null> {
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
    async findOneAndUpdate(query: FilterQuery<T>, update: UpdateQuery<T>): Promise<B | null> {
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
    async findPaginated(query: FilterQuery<T> = {}, page: number = 1, limit: number = 10, sort: SearchSortSpecification = {}): Promise<{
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
    async findByName(query: FilterQuery<T>, name: string): Promise<B[]> {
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
    async deleteMany(query: FilterQuery<T> = {}): Promise<number> {
        await this.ensureConnection();
        const result = await this.model.deleteMany(query);
        return result.deletedCount || 0;
    }

    /**
     * Count documents matching a query
     * @param query - The query to count the documents with
     * @returns The number of documents matching the query
     */
    async count(query: FilterQuery<T> = {}): Promise<number> {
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
     * @returns The updated document
     */
    async update(id: string, data: Partial<B>): Promise<B | null> {
        await this.ensureConnection();
        // Convert DTO to plain object for update
        const updateData = { ...data } as Record<string, unknown>;
        // Remove id fields to avoid immutable field update errors
        delete updateData.id;
        delete updateData._id;
        const doc = await this.model.findByIdAndUpdate(
            toMongooseId(id),
            updateData,
            { new: true, runValidators: true }
        );
        return doc ? this.toDTO(doc) : null;
    }

    /**
     * Clear all documents
     */
    async clear(): Promise<void> {
        await this.ensureConnection();
        await this.model.deleteMany({});
    }
}