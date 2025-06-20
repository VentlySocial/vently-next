import { connectToDatabase } from '../mongo-db-connection';
import mongoose, { Document, Model, Schema } from 'mongoose';

// Import all models
export * from './organization';
export * from './event';
export * from './user';
export * from './attendee';
export * from '../utils/mongooseId';

// Initialize database and collections
export async function initializeDatabase() {
    const db = await connectToDatabase();
    
    // Log connected collections for verification
    const collections = Object.keys(mongoose.connection.collections);
    console.log('Connected to MongoDB. Available collections:', collections);
    
    return db;
}

/**
 * Custom function to create and retrieve a Mongoose model.
 * Ensures that a model is not redefined if it already exists.
 * @template T - The document interface.
 * @template M - The model interface.
 * @param {string} modelName - The name of the model.
 * @param {Schema<T>} schema - The Mongoose schema.
 * @param {string} [collectionName] - Optional collection name.
 * @returns {M} - The Mongoose model.
 */
export function createModel<T extends Document, M extends Model<T>>(
    modelName: string, 
    schema: Schema<T>,
): M {
    return (mongoose.models[modelName] as M) || mongoose.model<T, M>(modelName, schema);
}

{/**
    TODO:
    - add functions to models to return entitiy
    - create function to modify a document in collection and auto update last written to time    
*/}