import { devConfig } from '../../dal/development-scripts/dev-config';

export const mongodbConfig = {
  uri: devConfig.mongodb.uri,
  options: {
    bufferCommands: false,
  },
  auth: {
    username: devConfig.mongodb.username,
    password: devConfig.mongodb.password,
  },
}; 