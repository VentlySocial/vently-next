interface DevConfig {
    mongodb: {
        uri: string;
        username: string;
        password: string;
    };
}

export const devConfig: DevConfig = {
    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/vently?authSource=admin',
        username: process.env.MONGODB_USERNAME || 'admin',
        password: process.env.MONGODB_PASSWORD || 'password',
    },
}; 