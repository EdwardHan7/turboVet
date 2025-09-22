import { Test } from '@nestjs/testing';
import { TasksModule } from './tasks.module';
import { PrismaModule } from '../prisma/prisma.module';
import { TasksController } from './tasks.controller';

describe('TasksController', () => {
  it('should be defined', async () => {
    const module = await Test.createTestingModule({ imports: [PrismaModule, TasksModule] }).compile();
    const ctrl = module.get(TasksController);
    expect(ctrl).toBeDefined();
  });
});


