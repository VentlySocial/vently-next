import { config } from '../../configs/config';

export const mongodbConfig = {
  uri: config.mongodb.uri,
  options: {
    bufferCommands: false,
  },
  auth: {
    username: config.mongodb.username,
    password: config.mongodb.password,
  },
}; 