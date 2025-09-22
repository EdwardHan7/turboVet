import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async list(params: { orgId: string; projectId?: string; status?: string; assigneeId?: string; page?: number; limit?: number; priority?: any; search?: string; sort?: 'createdAt' | 'priority' }) {
    const { orgId, projectId, status, assigneeId, page = 1, limit = 20, priority, search, sort = 'createdAt' } = params;
    return this.prisma.task.findMany({
      where: {
        orgId,
        projectId: projectId || undefined,
        status: (status as any) || undefined,
        assigneeId: assigneeId || undefined,
        priority: (priority as any) || undefined,
        title: search ? { contains: search, mode: 'insensitive' } : undefined,
      },
      orderBy: sort === 'priority' ? { priority: 'desc' } : { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async create(orgId: string, createdBy: string, data: { projectId: string; title: string; description?: string; assigneeId?: string; priority?: any; dueDate?: string | Date }) {
    const project = await this.prisma.project.findFirst({ where: { id: data.projectId, orgId } });
    if (!project) throw new BadRequestException('Project not found in your organization');
    const created = await this.prisma.task.create({
      data: {
        orgId,
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        assigneeId: data.assigneeId,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        createdBy,
      },
    });
    await this.audit.log({ orgId, actorId: createdBy, action: 'CREATE', entity: 'Task', entityId: created.id, diff: { title: data.title } });
    return created;
  }

  async update(orgId: string, userId: string, id: string, data: Partial<{ title: string; description: string; status: any; priority: any; assigneeId: string; dueDate: string | Date }>, role: string) {
    const task = await this.prisma.task.findFirst({ where: { id, orgId } });
    if (!task) throw new NotFoundException('Task not found');
    const isPrivileged = role === 'OWNER' || role === 'ADMIN' || role === 'MANAGER';
    const isAssigneeOrCreator = task.assigneeId === userId || task.createdBy === userId;
    if (!isPrivileged && !isAssigneeOrCreator) throw new ForbiddenException('Not allowed');
    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...data,
        updatedBy: userId,
      },
    });
    await this.audit.log({ orgId, actorId: userId, action: 'UPDATE', entity: 'Task', entityId: id, diff: data });
    return updated;
  }

  async remove(orgId: string, userId: string, id: string, role: string) {
    const task = await this.prisma.task.findFirst({ where: { id, orgId } });
    if (!task) throw new NotFoundException('Task not found');
    const isPrivileged = role === 'OWNER' || role === 'ADMIN' || role === 'MANAGER';
    if (!isPrivileged && task.createdBy !== userId) throw new ForbiddenException('Not allowed');
    await this.prisma.task.delete({ where: { id } });
    await this.audit.log({ orgId, actorId: userId, action: 'DELETE', entity: 'Task', entityId: id });
    return { success: true };
  }
}



