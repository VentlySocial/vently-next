import mongoose from 'mongoose';
import { testDatabase } from './test-db';
import { createMockData } from './mock-data';
import { testServices } from './test-services';
import { connectToDatabase } from '../../infrastructure/mongodb/mongo-db-connection';

const command = process.argv[2];

if (!command) {
    console.log('Usage: npx ts-node -P ./tsconfig.json run.ts [test|mock|services]');
    process.exit(1);
}

async function main() {
    try {
        await connectToDatabase();
        // Initialize database connection
        console.log("Database initialized");
        
        // Wait for connection to be ready
        if (mongoose.connection.readyState !== 1) {
            await new Promise<void>((resolve) => {
                if (mongoose.connection.readyState === 1) {
                    resolve();
                } else {
                    mongoose.connection.once('connected', () => resolve());
                }
            });
        }
        
        console.log('Connected to MongoDB');

        switch (command) {
            case 'test':
                console.log("Testing database...");
                await testDatabase();
                break;
            case 'mock':
                console.log('Creating mock data...');
                await createMockData();
                break;
            case 'services':
                console.log('Creating mock data...');
                await createMockData();
                console.log('Testing services...');
                await testServices();
                break;
            default:
                console.log('Unknown command. Use "test", "mock", or "services"');
                process.exit(1);
        }
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
    }
}

main(); 