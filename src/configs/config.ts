import 'server-only'

import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

export async function getSecretValue(client: SecretsManagerClient, secretKey: string): Promise<Record<string, unknown>> {
  try {
    const command = new GetSecretValueCommand({
      SecretId: secretKey,
    });

    const response = await client.send(command);

    if (response.SecretString) {
      return JSON.parse(response.SecretString);
    }

    throw new Error(`Secret value not found for key: ${secretKey}`);
  } catch (error) {
    console.error(`Error retrieving secret value for key ${secretKey}:`, error);
    throw error;
  }
}


interface Config {
  twilio: {
    accountSid: string;
    authToken: string;
    verifyServiceSid: string;
    sid: string;
    secret: string;
  };
  mongodb: {
    uri: string;
    username: string;
    password: string;
  };
  jwt: {
    secret: string;
  };
  auth: {
    cookieName: string;
  }
  debug: {
    enabled: boolean;
    bypassAuth: boolean;
    userId: string;
  },
  googleMaps: {
    apiKey: string;
    mapsApiKey: string;
  }
}

// Load environment variables
const config: Config = await loadConfig();

async function loadConfig() {
  const client = new SecretsManagerClient({
    region: process.env.AWS_REGION || 'us-west-2',
  });

  const mongoSecrets = await getSecretValue(client, process.env.MONGODB_SECRET_ARN || 'arn:aws:secretsmanager:us-west-2:122610503344:secret:dev/vently/docdb-IilVJ6');
  const jwt_secrets = await getSecretValue(client, process.env.JWT_SECRET_ARN || 'arn:aws:secretsmanager:us-west-2:122610503344:secret:dev/vently/jwt_secret_key-gSx5aZ');
  const twilio_secrets = await getSecretValue(client, process.env.TWILIO_SECRET_ARN || 'arn:aws:secretsmanager:us-west-2:122610503344:secret:dev/twilio/key-r4UlJh');

  const new_config = {
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID || twilio_secrets.AccountSid as string,
      authToken: process.env.TWILIO_AUTH_TOKEN || '',
      verifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID || '',
      sid: process.env.TWILIO_SID || twilio_secrets.SID as string,
      secret: process.env.TWILIO_SECRET || twilio_secrets.Secret as string,
    },
    mongodb: {
      uri: mongoSecrets.uri as string,
      username: mongoSecrets.username as string,
      password: mongoSecrets.password as string,
    },
    jwt: {
      secret: jwt_secrets.SecretKey as string,
    },
    auth: {
      cookieName: 'vently-auth-token',
    },
    debug: {
      enabled: process.env.DEBUGENABLED === 'true',
      bypassAuth: process.env.BYPASS_AUTH === 'true',
      userId: process.env.USER_ID || '',
    },
    googleMaps: {
      apiKey: process.env.GOOGLE_MAPS_API_KEY || 'AIzaSyAYdILGtNGTn64H_0FdkPEjnnqMlBwwRxE',
      mapsApiKey: process.env.GOOGLE_MAPS_MAPS_API_KEY || 'AIzaSyAYdILGtNGTn64H_0FdkPEjnnqMlBwwRxE',
    }
  };

  return new_config;

}

export { config };

