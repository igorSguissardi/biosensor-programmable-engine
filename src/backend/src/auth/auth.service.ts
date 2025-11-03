import { Injectable, BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-super-secret';
const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES = '7d';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PostgresPrismaService) {}

  async register(name: string, email: string, password: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new BadRequestException('Email already in use');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({ data: { name, email, passwordHash } });
    return this.stripSensitive(user as any);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) throw new UnauthorizedException('Invalid credentials');

    const accessToken = this.signToken({ sub: user.id, role: user.role }, { expiresIn: ACCESS_EXPIRES });
    const refreshToken = this.signToken({ sub: user.id }, { expiresIn: REFRESH_EXPIRES });

    return {
      accessToken,
      refreshToken,
      user: this.stripSensitive(user as any),
    };
  }

  signToken(payload: object, opts?: jwt.SignOptions) {
    return jwt.sign(payload as any, JWT_SECRET, opts);
  }

  verifyToken<T = any>(token: string): T {
    try {
      return jwt.verify(token, JWT_SECRET) as T;
    } catch (err) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async refresh(refreshToken: string) {
    const decoded: any = this.verifyToken(refreshToken);
    const userId = decoded?.sub;
    if (!userId) throw new UnauthorizedException('Invalid refresh token');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const accessToken = this.signToken({ sub: user.id, role: user.role }, { expiresIn: ACCESS_EXPIRES });
    const newRefreshToken = this.signToken({ sub: user.id }, { expiresIn: REFRESH_EXPIRES });
    return { accessToken, refreshToken: newRefreshToken };
  }

  async getMeByAccessToken(token: string) {
    const decoded: any = this.verifyToken(token);
    const userId = decoded?.sub;
    if (!userId) throw new UnauthorizedException('Invalid token');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return this.stripSensitive(user as any);
  }

  stripSensitive(user: any) {
    const { passwordHash, ...rest } = user;
    return rest;
  }
}
