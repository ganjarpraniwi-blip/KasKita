import type { Prisma, User } from '@prisma/client';
import { prisma } from '../../config/database.js';

export class AuthRepository {
    findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
            include: { role: true }
        });
    }

    async findById(id: number) {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                role: { select: { name: true } }
            }
        });

        if (!user) return null;

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role.name
        };
    }

    async createCashier(data: { name: string; email: string; password: string }): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }> {
        // Cari role 'cashier' terlebih dahulu
        let cashierRole = await prisma.role.findUnique({
            where: { name: 'cashier' }
        });

        if (!cashierRole) {
            cashierRole = await prisma.role.create({
                data: {
                    name: 'cashier',
                    description: 'Cashier standard access'
                }
            });
        }

        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: data.password,
                roleId: cashierRole.id
            },
            include: { role: true }
        });

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role.name
        };
    }
}