import mongoose from 'mongoose';
import { connectToDevDatabase } from './dev-db-connection';

export async function testDatabase() {
    try {
        // Connect to database
        await connectToDevDatabase();
        
        // Get all collections
        const collections = Object.keys(mongoose.connection.collections);
        console.log('Available collections:', collections);
        
        // Check each collection's document count
        for (const collectionName of collections) {
            const count = await mongoose.connection.collections[collectionName].countDocuments();
            console.log(`${collectionName}: ${count} documents`);
        }
        
        console.log('Database connection and collections verified successfully!');
    } catch (error) {
        console.error('Error testing database:', error);
        throw error;
    }
}