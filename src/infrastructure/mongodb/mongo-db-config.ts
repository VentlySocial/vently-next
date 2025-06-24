import { config } from '@/configs/config';

export const mongodbConfig = {
  uri: config.mongodb.uri,
  ssl: true,
  tlsAllowInvalidCertificates: true,
  sslValidate: false,
  options: {
    bufferCommands: false,
    tlsAllowInvalidCertificates: true
  },
  auth: {
    username: config.mongodb.username,
    password: config.mongodb.password,
  },
}; 