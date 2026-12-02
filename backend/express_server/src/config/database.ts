import { PrismaClient } from '@prisma/client';

import { env } from './env.js';

export const prisma = new PrismaClient({
    datasources: {
        db: {
            url: env.databaseUrl
        }
    }
});

export const connectDatabase = async (): Promise<void> => {
    await prisma.$connect();
};

export const disconnectDatabase = async (): Promise<void> => {
    await prisma.$disconnect();
};
