import mongoose from 'mongoose';
import { BaseRepository } from "@/infrastructure/mongodb/repositories/base-repository";
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';
import { BaseDTO } from '../dto/base-dto';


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
    T extends mongoose.Document,
    U extends Partial<T>,
    D extends BaseDTO,
    R extends BaseRepository<T, U>
> {
    protected model: mongoose.Model<T>;
    protected repository: R;
    protected cleanCreate: (item: T[]) => Promise<T[]>;
    protected postCreate: (item: T[]) => Promise<T[]>;
    protected cleanUpdate: (item: U[]) => Promise<U[]>;
    protected postUpdate: (item: T[]) => Promise<T[]>;
    protected preDelete: (item: T) => Promise<T>;
    protected toDTO: (item: T) => D;
    protected toDocument: (item: D) => T;

    constructor(model: mongoose.Model<T>, repository: R) {
        this.model = model;
        this.repository = repository;
        this.cleanCreate = (items: T[]) => {
            return Promise.resolve(items);
        }
        this.cleanUpdate = async (items: U[]) => {
            return Promise.resolve(items);
        }
        this.postCreate = (items: T[]) =>  {
            return Promise.resolve(items);
        }
        this.postUpdate = (items: T[]) => {
            return Promise.resolve(items);
        }
        this.preDelete = (item: T) => {
            return Promise.resolve(item);
        }
        //TODO: fix this
        this.toDTO = (item: T) => {
            return item as unknown as D;
        }
        this.toDocument = (item: D) => {
            return item as unknown as T;
        }
    }

    /**
     * Create item
     * @param item - The item to create
     * @returns The created item
     */
    async createItems(items: T[]) {
        const cleanedItems = await this.cleanCreate(items);
        const createdItems = await this.repository.createMany(cleanedItems);
        const postCreatedItems = await this.postCreate(createdItems);
        return postCreatedItems;
    }

    /**
     * Get item by id
     * @param id - The id of the item to get
     * @returns The item found
     */
    async getItemById(id: string) {
        const item = await this.repository.findById(toMongooseId(id));
        if (!item) {
            throw new NotFoundError(this.model.modelName, id);
        }
        return item;
    }

    /**
     * Get items by ids
     * @param ids - The ids of the items to get
     * @returns The items found
     */
    async getItemsByIds(ids: string[]) {
        const items = await this.repository.findByIds(ids.map(toMongooseId));
        const foundIds = new Set(items.map(item => item._id!.toString()));
        const missingIds = ids.filter(id => !foundIds.has(id));
        if (missingIds.length > 0) {
            throw new NotFoundError(this.model.modelName, missingIds.join(', '));
        }
        return items;
    }

    /**
     * get all items in the collection
     */
    async getItems(): Promise<T[]> {
        return await this.repository.find({});
    }

    //retrieve most recent by mongo, update the item, then save
    //Do by the service
    /**
     * Update item
     * @param items - The items to update
     * @returns The updated items
     */
    async updateItems(items: U[]) {


        //Check that each updateItem has an id and exists in the database
        items.forEach(item => {
            if (!item._id) {
                throw new ValidationError(`${this.model.modelName} id is required`);
            }
        });
        const missingIds = await this.repository.missingIds(items.map(item => toMongooseId(item._id!.toString())));
        if (missingIds.length > 0) {
            throw new NotFoundError(this.model.modelName, missingIds.join(', '));
        }

        //Clean the items
        const cleanedItems = await this.cleanUpdate(items);

        //Update the items
        const updatedItems = await this.repository.updateManyById(cleanedItems.map(item => ({
            _id: toMongooseId(item.id!),
            ...item
        })));

        //Post update the items
        this.postUpdate(updatedItems.updatedDocuments);
        return updatedItems.updatedDocuments;
    }

    /**
     * Delete item
     * @param id - The id of the item to delete
     * @returns The deleted item
     */
    async deleteItem(id: string) {
        try {
            await this.getItemById(id);
            const deletedItem = await this.repository.deleteById(toMongooseId(id));
            if (!deletedItem) {
                throw new NotFoundError(this.model.modelName, id);
            }
            return deletedItem;
        } catch (error) {
            throw new ServiceError(`Failed to delete item: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
}