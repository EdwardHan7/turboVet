import { Test } from '@nestjs/testing';
import { AuthModule } from './auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthController } from './auth.controller';

describe('AuthController', () => {
  it('should be defined', async () => {
    const module = await Test.createTestingModule({ imports: [PrismaModule, AuthModule] }).compile();
    const ctrl = module.get(AuthController);
    expect(ctrl).toBeDefined();
  });
});


