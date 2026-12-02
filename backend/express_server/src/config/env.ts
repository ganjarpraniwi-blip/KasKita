import 'dotenv/config';

import type { SignOptions } from 'jsonwebtoken';

const required = (name: string, value: string | undefined): string => {
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
};

const createDatabaseUrl = (): string => {
    if (process.env.DATABASE_URL) {
        return process.env.DATABASE_URL;
    }

    const host = process.env.DB_HOST;
    const user = process.env.DB_USER;
    const database = process.env.DB_NAME;
    if (!host || !user || !database) {
        throw new Error('Set DATABASE_URL or DB_HOST, DB_USER, and DB_NAME.');
    }

    const username = encodeURIComponent(user);
    const password = encodeURIComponent(process.env.DB_PASSWORD ?? '');
    const port = Number(process.env.DB_PORT) || 3306;
    const ssl = process.env.DB_SSL === 'true' ? '?sslaccept=strict' : '';

    return `mysql://${username}:${password}@${host}:${port}/${encodeURIComponent(database)}${ssl}`;
};

const jwtSecret = required('JWT_SECRET', process.env.JWT_SECRET).trim();
if (Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be at least 32 bytes long.');
}

const jwtExpiresIn =
    process.env.JWT_EXPIRES_IN || '1d';
if (!/^\d+(s|m|h|d)$/.test(jwtExpiresIn)) {
    throw new Error('JWT_EXPIRES_IN must be a duration such as 15m, 1h, or 1d.');
}

const cloudinaryValues = [
    process.env.CLOUDINARY_CLOUD_NAME,
    process.env.CLOUDINARY_API_KEY,
    process.env.CLOUDINARY_API_SECRET
];
const cloudinaryConfigured = cloudinaryValues.every(Boolean);
if (cloudinaryValues.some(Boolean) && !cloudinaryConfigured) {
    throw new Error('Set all three CLOUDINARY_* environment variables or leave all empty.');
}

const rawPort = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(rawPort) || rawPort < 1 || rawPort > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
}

export const env = {
    databaseUrl: createDatabaseUrl(),
    jwtSecret,
    jwtExpiresIn: jwtExpiresIn as NonNullable<SignOptions['expiresIn']>,
    port: rawPort,
    ip: process.env.IP || '0.0.0.0',
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    cloudinary: cloudinaryConfigured
        ? {
              cloudName: cloudinaryValues[0]!,
              apiKey: cloudinaryValues[1]!,
              apiSecret: cloudinaryValues[2]!
          }
        : null
};
