import 'server-only'

import mongoose, { Document, HydratedDocument } from 'mongoose';
import { BaseRepository } from "../repositories/base-repository";
import { BaseDTO } from '../dto/base.dto';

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
    D extends (dto: B) => HydratedDocument<T>,
    R extends BaseRepository<T, B, F, D>
> {
    protected model: mongoose.Model<T>;
    protected repository: R;
    protected toDTO: (item: T) => B;
    protected toDocument: (dto: B) => HydratedDocument<T>;

    constructor(model: mongoose.Model<T>, repository: R, toDTO: F, toDocument: D) {
        this.model = model;
        this.repository = repository;
        this.toDTO = toDTO;
        this.toDocument = toDocument;
    }

    async findAll(): Promise<B[]> {
        return this.repository.findAll();
    }

    async clear(): Promise<void> {
        await this.repository.clear();
    }
}