import 'server-only'

export interface Config {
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
  },
  aws: {
    region: string,
    bucketName: string,
    accessKeyId: string,
    secretAccessKey: string,
  }
  images: {
    baseUrl: string;
  }
}

// Load environment variables
const config: Config = {
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID || '',
      authToken: process.env.TWILIO_AUTH_TOKEN || '',
      verifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID || '',
      sid: process.env.TWILIO_SID || '',
      secret: process.env.TWILIO_SECRET ||  '',
    },
    mongodb: {
      uri: process.env.MONGODB_URI || '',
      username: process.env.MONGODB_USERNAME || '',
      password: process.env.MONGODB_PASSWORD || '',
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'TEST_SECRET',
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
    },
    aws: {
      region: process.env.AWS_REGION || 'us-west-1',
      bucketName: process.env.AWS_BUCKET_NAME || 'vently-source-images-bucket-dev',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
    images: {
      baseUrl: process.env.IMAGES_BASE_URL || 'https://images.dev.vently.com/',
    }
  };

export { config };

