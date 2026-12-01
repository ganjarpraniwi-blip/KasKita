import type { User } from '@prisma/client';

import { prisma } from '../../config/database.js';

export class AuthRepository {
    findByEmail(email: string): Promise<User | null> {
        return prisma.user.findUnique({ where: { email } });
    }

    findById(id: number): Promise<Pick<User, 'id' | 'name' | 'email' | 'role'> | null> {
        return prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, role: true }
        });
    }

    createCashier(data: { name: string; email: string; password: string }): Promise<User> {
        return prisma.user.create({
            data: {
                ...data,
                role: 'cashier'
            }
        });
    }
}
