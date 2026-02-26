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

interface FirebaseConfig {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
  universe_domain: string;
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
    env: string;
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
  firebase: FirebaseConfig;
  agent: {
    /** Optional API key for agent/AI endpoints. If set, requests must include X-API-Key header. */
    apiKey: string;
  };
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
  secretKey: process.env.STREAM_CHAT_SECRET_KEY || ''
}

const streamChatSecretValue = process.env.STREAM_CHAT_SECRET_VALUE
if (streamChatSecretValue) {
  const secretValue = JSON.parse(streamChatSecretValue) as StreamChatSecretValue
  streamChatConfig.apiKey = secretValue.ApiKey
  streamChatConfig.secretKey = secretValue.SecretKey
}

const firebaseConfig: FirebaseConfig = {
  type: process.env.FIREBASE_TYPE || 'service_account',
  project_id: process.env.FIREBASE_PROJECT_ID || 'vently-2ae51',
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID || '13dcac48ab16326c7813dd225e394f05dbe4f8c3',
  private_key: `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCfEFVRTbypHjjhYAd1pcYQ+Jhs306RnnHXwpGyWm6dbyH0z/0jHMMs1RttfLw6KdVHONrnDc6uhFjOYjzHRGpEFLrlFdYkiIRteFtOxkf14s63W6Y+vMNgFB/yP6UNrfqmk5SNSwcgFaLkFrhQpsxLEkZs76lBg9eXzWcwM/l3j4c1fROGvoYmooYxsYKJo97csb0d2fzqKsRik5PS+ielaMgqVax1Ht7lK+YIOvvrsZcFxMXEz0mQb5+7GqUGpTzZCGCuhuk11jFj/oXW6Y0BRy7qPI3Z1vFFRmL3Jis5qJk/w7yYZnYdUucn4QKLEd7lrpkumdpQ2hFRGKfg7MbdAgMBAAECggEAKNs3puoKPwBByPXzBI9/iAVqlXBoTHP/ttVFuiOLTQnqFWlFEntFUKMuZ9mFuYTcQO6EH5wGzgG1k9Fc3iwfBXyzorsQpZKhPUMQZPP+MNTAlw1F7tBqeKfCquUZHqHlA1td6UrvuhiEngSN9D1btR6tEzcd6POV8WpzikiXV9OQyCr63x5ttiH1k1vToyiB+hR8ce7zdAmei1gIkmLYSrJRiWwUetVBNZgowChGITgUt4tLaKccR+y5JHYTYCdKSq/LWT6oxbxfXFJfBXqPwuzmXInzFCfPwHNa319DacIecgX4QfDblb3FGOfpItnIoqsW06PJaG/IYJJ4Oiu4uwKBgQDPzXeQm+bWPlMYzOB8q+fV3S7U7dkkeNHoofDZtt8JTWNQ7iQ6/y3yPKVMggbsKNPubarF4rRA/+T5xOVC8Y1E+9K2Vi2ht2TSzCed/fqFDYfbvCNkU0CNL+f68/R9DrnVd1pbXrH2tJhzag+wRn8mOySxeBd+sDS5O4v19WyM0wKBgQDD9PC6uIP0qyB2ai+y7kk08nyI1/eT/DNW75x8SKiKXS7GLM0UvYFcDrlXwN/jybyPUSJjKQyvmT97nOe6Jajzy98YOm9Ycc+DAVMcIk1mM9aK9o4GR7Ztco2B6Gk+xTziTX0P3X2yM5g22sAVLJ1QU43vbWlNaZdBxNwHhbdPjwKBgHdobus22seDmsZmfBzHv3mCFrYeUqeFkcEmxTqlvbYftRE9Nq58Ec/fj3DOSuILd/TLKdV6NvAe21m3DbKREQdx2RwTmzcRJiuHSsCbwAgSxV27125/9FjtDVWEN5phCuIiKlbUrFjCX9P6Pzeg2tGCLMyZ4I5Y/ILwN7XHKHAnAoGBAKFoOnmyzo5T/rNLF+sMt6QzMD0Pl1B/5lHvoDgHKTx/MK3v7STuS4VmY2hS6JgabYSnUenXwClL06ygO4dqydW20haE235AkKraBnkgEBzlCg0AtU+a9jsEpmag5z/a+yF0rlTJHmYQdYqJeLp4O0QU7s6OkrQ/C2YTHyHbFHklAoGBAMkOfo4FU5QJ85hvWxGfIqT34j2baL2T3xEAZvCGYQdwOnCoL2QVj4g9P+7Y/kNAo43ACbGdKq0FeqSXNd9h6gzegib/AK3ZT7CvssOhup11SzGpVTkm8ZPv5a1JAcpZjdCfTLD4IXu3Y54U3mXkhT9COllhvU1LJHGrvDL24JXX
-----END PRIVATE KEY-----
`,
  client_email: process.env.FIREBASE_CLIENT_EMAIL || 'firebase-adminsdk-fbsvc@vently-2ae51.iam.gserviceaccount.com',
  client_id: process.env.FIREBASE_CLIENT_ID || '112128325009550862661',
  auth_uri: process.env.FIREBASE_AUTH_URI || 'https://accounts.google.com/o/oauth2/auth',
  token_uri: process.env.FIREBASE_TOKEN_URI || 'https://oauth2.googleapis.com/token',
  auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_X509_CERT_URL || 'https://www.googleapis.com/oauth2/v1/certs',
  client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL || 'https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40vently-2ae51.iam.gserviceaccount.com',
  universe_domain: process.env.FIREBASE_UNIVERSE_DOMAIN || 'googleapis.com',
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
    env: process.env.NODE_ENV === 'development' ? 'dev' : 'prod',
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
  firebase: firebaseConfig,
  agent: {
    apiKey: process.env.AGENT_API_KEY || '',
  },
};

export { config };

