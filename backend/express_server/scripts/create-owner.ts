import 'dotenv/config';

import bcrypt from 'bcryptjs';
import { PrismaClient, Prisma } from '@prisma/client';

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

    // Catatan: Jika DTO masih menggunakan string role, kita sesuaikan atau tangani roleId di sini
    const input = parseCreateUser({
        name: rawName,
        email: rawEmail,
        password,
        role: 'owner' // nanti bisa disesuaikan dengan struktur DTO baru jika perlu
    });

    if (Buffer.byteLength(input.password, 'utf8') < 12) {
        throw new Error('OWNER_PASSWORD must be at least 12 bytes for the initial owner.');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const owner = await prisma.$transaction(async (transaction: Prisma.TransactionClient) => {
        // 1. Cari atau pastikan role 'owner' ada di tabel roles
        let ownerRole = await transaction.role.findUnique({
            where: { name: 'owner' }
        });

        // Jika role owner belum ada di database, kita buat secara otomatis
        if (!ownerRole) {
            ownerRole = await transaction.role.create({
                data: {
                    name: 'owner',
                    description: 'Administrator with full access'
                }
            });
        }

        // 2. Cek apakah sudah ada user yang menggunakan role owner
        const existingOwnerCount = await transaction.user.count({ 
            where: { roleId: ownerRole.id } 
        });
        
        if (existingOwnerCount > 0) {
            throw new Error('An owner already exists; refusing to create another bootstrap owner.');
        }

        // 3. Buat user baru dengan relasi roleId
        return transaction.user.create({
            data: {
                name: input.name,
                email: input.email,
                password: passwordHash,
                roleId: ownerRole.id
            },
            select: { 
                id: true, 
                name: true, 
                email: true, 
                role: { select: { name: true } } 
            }
        });
    }, { isolationLevel: 'Serializable' });

    console.log(`Created initial owner account ${owner.email} (id ${owner.id}) with role '${owner.role.name}'.`);
};

void createInitialOwner()
    .catch((error: unknown) => {
        console.error('Could not create initial owner:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });