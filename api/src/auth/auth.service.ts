import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    return user;
  }

  async login(email: string, password: string): Promise<Tokens> {
    const user = await this.validateUser(email, password);
    const memberships = await this.prisma.membership.findMany({ where: { userId: user.id } });
    if (memberships.length === 0) throw new BadRequestException('User has no organization');
    const primaryMembership = memberships[0];
    const payload = { sub: user.id, orgId: primaryMembership.orgId, role: primaryMembership.role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_SECRET as string,
      expiresIn: '15m',
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET as string,
      expiresIn: '7d',
    });
    return { accessToken, refreshToken };
  }

  async refresh(token: string): Promise<Tokens> {
    const decoded = await this.jwt.verifyAsync(token, { secret: process.env.JWT_REFRESH_SECRET as string });
    const { sub, orgId, role } = decoded as { sub: string; orgId: string; role: string };
    const accessToken = await this.jwt.signAsync({ sub, orgId, role }, { secret: process.env.JWT_SECRET as string, expiresIn: '15m' });
    const refreshToken = await this.jwt.signAsync({ sub, orgId, role }, { secret: process.env.JWT_REFRESH_SECRET as string, expiresIn: '7d' });
    return { accessToken, refreshToken };
  }
}



