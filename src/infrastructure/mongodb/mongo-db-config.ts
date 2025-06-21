import { devConfig } from '../../dal/development-scripts/dev-config';

export const mongodbConfig = {
  uri: devConfig.mongodb.uri,
  ssl: true,
  tlsAllowInvalidCertificates: true,
  sslValidate: false,
  options: {
    bufferCommands: false,
    tlsAllowInvalidCertificates: true
  },
  auth: {
    username: devConfig.mongodb.username,
    password: devConfig.mongodb.password,
  },
}; 