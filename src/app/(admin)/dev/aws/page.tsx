import { getSession } from '@/lib/session/web-session';
import { redirect } from 'next/navigation';
import { config } from '@/configs/config';
import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vently :: AWS Identity",
  description: "View AWS identity and credentials for the current session.",
};

export default async function AwsIdentityPage() {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  // Get AWS credentials and identity information
  const stsClient = new STSClient({
    region: process.env.AWS_REGION || 'us-west-2',
  });

  const command = new GetCallerIdentityCommand({});
  const response = await stsClient.send(command);
  const awsIdentity = {
    userId: response.UserId,
    account: response.Account,
    arn: response.Arn,
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">AWS Identity Information</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Current Session Details</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">User ID:</label>
            <p className="mt-1 text-sm text-gray-900">{session.userId || 'Not available'}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Organization ID:</label>
            <p className="mt-1 text-sm text-gray-900">
              {session.currentHostOrganizationId || 'Not available'}
            </p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-md">
          <h3 className="text-lg font-medium mb-2">AWS Identity Information</h3>
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">AWS User ID:</label>
              <p className="mt-1 text-sm text-gray-900">{awsIdentity.userId || 'Not available'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">AWS Account:</label>
              <p className="mt-1 text-sm text-gray-900">{awsIdentity.account || 'Not available'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">AWS ARN:</label>
              <p className="mt-1 text-sm text-gray-900">{awsIdentity.arn || 'Not available'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">AWS Access Key:</label>
              <p className="mt-1 text-sm text-gray-900">{config.aws.accessKeyId || 'Not available'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">AWS Secret Access Key:</label>
              <p className="mt-1 text-sm text-gray-900">{config.aws.secretAccessKey || 'Not available'}</p>
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-md">
          <h3 className="text-lg font-medium mb-2">Full Session Object</h3>
          <pre className="text-xs text-gray-600 overflow-auto">
            {JSON.stringify(session, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
