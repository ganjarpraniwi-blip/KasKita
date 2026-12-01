import 'dotenv/config';

import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

import { env } from '../src/config/env.js';
import { parseCreateUser } from '../src/modules/users/user.dto.js';

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: env.databaseUrl
        }
    }
});

const createInitialOwner = async (): Promise<void> => {
    const [rawName, rawEmail] = process.argv.slice(2);
    const password = process.env.OWNER_PASSWORD;

    if (!rawName || !rawEmail || !password) {
        throw new Error(
            'Usage: set OWNER_PASSWORD, then run npm run create-owner -- "Owner Name" owner@example.com'
        );
    }

    const input = parseCreateUser({
        name: rawName,
        email: rawEmail,
        password,
        role: 'owner'
    });
    if (Buffer.byteLength(input.password, 'utf8') < 12) {
        throw new Error('OWNER_PASSWORD must be at least 12 bytes for the initial owner.');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const owner = await prisma.$transaction(async (transaction) => {
        const existingOwnerCount = await transaction.user.count({ where: { role: 'owner' } });
        if (existingOwnerCount > 0) {
            throw new Error('An owner already exists; refusing to create another bootstrap owner.');
        }

        return transaction.user.create({
            data: {
                name: input.name,
                email: input.email,
                password: passwordHash,
                role: 'owner'
            },
            select: { id: true, name: true, email: true, role: true }
        });
    }, { isolationLevel: 'Serializable' });

    console.log(`Created initial owner account ${owner.email} (id ${owner.id}).`);
};

void createInitialOwner()
    .catch((error: unknown) => {
        console.error('Could not create initial owner:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
