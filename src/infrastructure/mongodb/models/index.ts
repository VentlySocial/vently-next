import { connectToDatabase } from '../mongo-db-connection';
import mongoose, { model, Model, Schema } from 'mongoose';

export * from '../utils/mongooseId'

// Initialize database and collections
export async function initializeDatabase() {
    const db = await connectToDatabase();
    
    // Log connected collections for verification
    const collections = Object.keys(mongoose.connection.collections);
    console.log('Connected to MongoDB. Available collections:', collections);
    
    return db;
}

export function createModel<T>(modelName: string, schema: Schema<T>): Model<T> {
    if (mongoose.models[modelName]) {
        return mongoose.models[modelName] as Model<T>;
    }

    return model<T>(modelName, schema)
}

initializeDatabase();