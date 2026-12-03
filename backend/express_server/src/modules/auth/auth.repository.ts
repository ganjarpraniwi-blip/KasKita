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

}