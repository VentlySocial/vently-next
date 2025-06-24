import { Button } from '@/components/ui/button';
import { databaseClient } from '@/infrastructure/mongodb/database-client';
import { createMockDataAction } from './_actions/mock-data';

async function testMongoConnection(): Promise<boolean> {
  databaseClient.connect();
  const isConnected = databaseClient.getIsConnected();
  return isConnected;
}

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
          <h2 className={`text-xl font-semibold ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}>
            Connection Status: {isConnected ? 'Connected' : 'Failed'}
          </h2>
        </div>

        <Button onClick={createMockDataAction}>Create Mock Data</Button>
      </div>
    </div>
  );
}
