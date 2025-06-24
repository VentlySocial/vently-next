import { connectToDatabase } from '../mongo-db-connection';
import mongoose, { model, Model, Schema } from 'mongoose';

// Import all models
export * from './organization';
export * from './event';
export * from './user';
export * from './attendee';
export * from '../utils/mongooseId';
export * from './tickets';
export * from './physical-location';

// Initialize database and collections
export async function initializeDatabase() {
    const db = await connectToDatabase();
    
    // Log connected collections for verification
    const collections = Object.keys(mongoose.connection.collections);
    console.log('Connected to MongoDB. Available collections:', collections);
    
    return db;
}


export function createModel<T>(modelName: string, schema: Schema<T>): Model<T> {
    return model<T>(modelName, schema)
}