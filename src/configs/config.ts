import 'server-only'

interface JwtConfig {
  secret: string;
}

interface JwtSecretValue {
  SecretKey: string;
}

interface TwilioConfig {
  accountSid: string;
  authToken: string;
  verifyServiceSid: string;
  sid: string;
  secret: string;
}

interface TwilioSecretValue {
  Sid: string;
  Secret: string;
  AccountSid: string;
}

interface MongoDbConfig {
  uri: string;
  username: string;
  password: string;
}

interface MongoDbSecretValue {
  host: string;
  port: number;
  username: string;
  password: string;
}

export interface Config {
  twilio: TwilioConfig;
  mongodb: MongoDbConfig;
  jwt: JwtConfig;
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
  },
  mixpanel: {
    token: string;
  },
  openai: {
    key: string;
  }
}

const twilioConfig: TwilioConfig = {

  accountSid: process.env.TWILIO_ACCOUNT_SID || '',
  authToken: process.env.TWILIO_AUTH_TOKEN || '',
  verifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID || '',
  sid: process.env.TWILIO_SID || '',
  secret: process.env.TWILIO_SECRET || '',
}

const twilioSecretValue = process.env.TWILIO_SECRET_VALUE
if (twilioSecretValue) {
  const secretValue = JSON.parse(twilioSecretValue) as TwilioSecretValue
  twilioConfig.accountSid = secretValue.AccountSid
  twilioConfig.sid = secretValue.Sid
  twilioConfig.secret = secretValue.Secret
}

const mongoDbConfig: MongoDbConfig = {
  uri: process.env.MONGODB_URI || '',
  username: process.env.MONGODB_USERNAME || '',
  password: process.env.MONGODB_PASSWORD || '',
}

const mongoDbSecretValue = process.env.MONGODB_SECRET_VALUE
if (mongoDbSecretValue) {
  const secretValue = JSON.parse(mongoDbSecretValue) as MongoDbSecretValue
  mongoDbConfig.uri = `mongodb://${secretValue.username}:${secretValue.password}@${secretValue.host}:${secretValue.port}/vently?ssl=true&retryWrites=false`
  mongoDbConfig.username = secretValue.username
  mongoDbConfig.password = secretValue.password
}

const jwtConfig: JwtConfig = {
  secret: process.env.JWT_SECRET || 'TEST_SECRET',
}

const jwtSecretValue = process.env.JWT_SECRET_VALUE
if (jwtSecretValue) {
  const secretValue = JSON.parse(jwtSecretValue) as JwtSecretValue
  jwtConfig.secret = secretValue.SecretKey
}




// Load environment variables
const config: Config = {
  twilio: twilioConfig,
  mongodb: mongoDbConfig,
  jwt: jwtConfig,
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
    region: process.env.AWS_REGION || 'us-west-2',
    bucketName: process.env.AWS_BUCKET_NAME || 'vently-raw-images-dev',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
  images: {
    baseUrl: process.env.IMAGES_BASE_URL || 'https://images.dev.vently.com/',
  },
  mixpanel: {
    token: "b6459499719e3ec58e05053cf82db316"
  },
  openai: {
    key: process.env.OPENAI_KEY || '',
  }
};

export { config };

