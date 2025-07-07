import 'server-only'

import { config } from '@/configs/config';

export const dynamic = 'force-dynamic'

export const mongodbConfig = {
  uri: config.mongodb.uri,
  ssl: true,
  tlsAllowInvalidCertificates: true,
  sslValidate: false,
  options: {
    bufferCommands: true,
    tlsAllowInvalidCertificates: true
  },
  auth: {
    username: config.mongodb.username,
    password: config.mongodb.password,
  },
}; 