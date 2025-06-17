import mongoose from 'mongoose';
import { devConfig } from './dev-config';

export async function connectToDevDatabase(): Promise<typeof mongoose> {
  if (!devConfig.mongodb.uri) {
    throw new Error(
      'Please define the MONGODB_URI environment variable inside .env.local'
    );
  }

  try {
    const conn = await mongoose.connect(devConfig.mongodb.uri, {
      bufferCommands: false,
    });
    return conn;
  } catch (e) {
    throw e;
  }
} 