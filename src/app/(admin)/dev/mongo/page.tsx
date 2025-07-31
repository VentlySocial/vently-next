import { VentlyButton } from '@/components/vently-button';
import { databaseClient } from '@/infrastructure/mongodb/database-client';
import { createMockDataAction, createMockEvent, fixOrganization } from './_actions/mock-data';
import { Suspense } from 'react';
import { Metadata } from "next";

async function testMongoConnection(): Promise<boolean> {
  await databaseClient.connect();
  const isConnected = databaseClient.getIsConnected();
  return isConnected;
}

export const metadata: Metadata = {
  title: "Vently :: MongoDB Connection Test",
  description: "Test MongoDB connection and create mock data for Vently.",
};

export default async function MongoTestPage() {
  const isConnected = await testMongoConnection();

  return (
    <div className='container mx-auto p-8'>
      <h1 className='text-3xl font-bold mb-6'>MongoDB Connection Test</h1>

      <div className='bg-white rounded-lg shadow-md p-6'>
        <div className='flex items-center mb-4'>
          <div
            className={`w-4 h-4 rounded-full mr-3 ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <Suspense>
            <h2
              className={`text-xl font-semibold ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}>
              Connection Status: {isConnected ? 'Connected' : 'Failed'}
            </h2>
          </Suspense>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <VentlyButton className='hidden' onClick={createMockDataAction}>Create Mock Data</VentlyButton>
        )}
        <br />
        <br />
        <VentlyButton onClick={fixOrganization}>Fix Organization</VentlyButton>
        <br />
        <VentlyButton onClick={createMockEvent}>Create Mock Event</VentlyButton>
      </div>
    </div>
  );
}
