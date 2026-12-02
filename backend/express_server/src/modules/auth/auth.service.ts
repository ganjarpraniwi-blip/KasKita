import bcrypt from 'bcryptjs';

import { HttpError } from '../../utils/http-error.js';
import { jwtService, type JwtService } from '../../utils/jwt.js';
import { AuthRepository } from './auth.repository.js';
import type { LoginInput, RegisterInput } from './auth.dto.js';

interface AuthRepositoryPort {
    findByEmail(email: string): Promise<{
        id: number;
        name: string;
        email: string;
        password: string;
        role: { name: string };
    } | null>;
    createCashier(data: { name: string; email: string; password: string }): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }>;
    findById(id: number): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    } | null>;
}

export class AuthService {
    constructor(
        private readonly authRepository: AuthRepositoryPort = new AuthRepository(),
        private readonly tokenService: JwtService = jwtService
    ) {}

    async register(input: RegisterInput) {
        const password = await bcrypt.hash(input.password, 12);
        const user = await this.authRepository.createCashier({
            name: input.name,
            email: input.email,
            password
        });

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
    }

    async login(input: LoginInput) {
        return this.loginWithRole(input);
    }

    async loginOwner(input: LoginInput) {
        return this.loginWithRole(input, 'owner');
    }

    private async loginWithRole(input: LoginInput, requiredRole?: 'owner') {
        const user = await this.authRepository.findByEmail(input.email);
        if (!user || !(await bcrypt.compare(input.password, user.password))) {
            throw new HttpError(401, 'Email atau password salah.');
        }

        if (requiredRole && user.role.name !== requiredRole) {
            throw new HttpError(401, 'Email atau password salah.');
        }

        const token = this.tokenService.generateToken(user.id);

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role.name
            }
        };
    }

    async authenticate(token: string) {
        const userId = this.tokenService.verifyToken(token);
        const user = await this.authRepository.findById(userId);
        if (!user) {
            throw new HttpError(401, 'Akun tidak lagi tersedia.'); // atau HttpError
        }

        return {
            id: user.id,
            email: user.email,
            role: user.role
        };
    }
}

export const authService = new AuthService();