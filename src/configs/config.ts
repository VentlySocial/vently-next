import 'server-only'

interface JwtConfig {
  secret: string;
}

interface JwtSecretValue {
  SecretKey: string;
}

interface StripeConfig {
  apiKey: string;
  publishableKey: string;
  webhookSecret: string;
  actWebhookSecret: string;
}

interface StripeSecretValue {
  ApiKey: string;
  PublishableKey: string;
  WebhookSecret: string;
  ActWebhookSecret: string;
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

interface EmailConfig {
  roleArn: string;
}

interface StreamChatSecretValue {
  ApiKey: string;
  SecretKey: string;
}

interface StreamChatConfig {
  apiKey: string;
  secretKey: string;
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
  },
  stripe: StripeConfig;
  email: EmailConfig;
  streamChat: StreamChatConfig;
}

const emailConfig: EmailConfig = {
  roleArn: process.env.EMAIL_ROLE_ARN || '',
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

const stripeConfig: StripeConfig = {
  apiKey: process.env.STRIPE_API_KEY || '',
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  actWebhookSecret: process.env.STRIPE_WEBHOOK_ACT_SECRET || '',
}

const stripeSecretValue = process.env.STRIPE_SECRET_VALUE
if (stripeSecretValue) {
  const secretValue = JSON.parse(stripeSecretValue) as StripeSecretValue
  stripeConfig.apiKey = secretValue.ApiKey
  stripeConfig.publishableKey = secretValue.PublishableKey
  stripeConfig.webhookSecret = secretValue.WebhookSecret
  stripeConfig.actWebhookSecret = secretValue.ActWebhookSecret
}

const streamChatConfig: StreamChatConfig = {
  apiKey: process.env.STREAM_CHAT_API_KEY || '',
  secretKey: process.env.STREAM_CHAT_SECRET_KEY || '',
}

const streamChatSecretValue = process.env.STREAM_CHAT_SECRET_VALUE
if (streamChatSecretValue) {
  const secretValue = JSON.parse(streamChatSecretValue) as StreamChatSecretValue
  streamChatConfig.apiKey = secretValue.ApiKey
  streamChatConfig.secretKey = secretValue.SecretKey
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
    enabled: process.env.DEBUG_ENABLED === 'true',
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
    baseUrl: process.env.IMAGES_BASE_URL || 'https://images.vently.com/',
  },
  mixpanel: {
    token: "b6459499719e3ec58e05053cf82db316"
  },
  openai: {
    key: process.env.OPENAI_KEY || '',
  },
  stripe: stripeConfig,
  email: emailConfig,
  streamChat: streamChatConfig,
};

export { config };

