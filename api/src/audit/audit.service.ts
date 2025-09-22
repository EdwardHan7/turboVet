import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  private readonly logger = new Logger('Audit');
  constructor(private readonly prisma: PrismaService) {}

  async log(params: { orgId: string; actorId: string; action: string; entity: string; entityId: string; diff?: any }) {
    const { orgId, actorId, action, entity, entityId, diff } = params;
    this.logger.log(`${action} ${entity}#${entityId} by ${actorId} @org ${orgId}`);
    try {
      await this.prisma.auditLog.create({ data: { orgId, actorId, action, entity, entityId, diff } });
    } catch (e) {
      this.logger.error('Failed to persist audit log', e as any);
    }
  }

  async list(orgId: string, take = 50) {
    return this.prisma.auditLog.findMany({ where: { orgId }, orderBy: { at: 'desc' }, take });
  }
}


