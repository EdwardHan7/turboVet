import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator';
import { JwtAuthGuard, RolesGuard } from '../auth/roles.guard';
import { TasksService } from './tasks.service';
import { IsIn, IsOptional, IsString, IsDateString } from 'class-validator';

class CreateTaskDto {
  @IsString()
  projectId!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(['TODO', 'IN_PROGRESS', 'DONE'])
  status?: 'TODO' | 'IN_PROGRESS' | 'DONE';

  @IsOptional()
  @IsIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @ApiQuery({ name: 'projectId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ['TODO', 'IN_PROGRESS', 'DONE'] })
  @ApiQuery({ name: 'assigneeId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'priority', required: false, enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'sort', required: false, enum: ['createdAt', 'priority'] })
  async list(
    @Req() req: any,
    @Query('projectId') projectId?: string,
    @Query('status') status?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('priority') priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT',
    @Query('search') search?: string,
    @Query('sort') sort?: 'createdAt' | 'priority'
  ) {
    const { orgId } = req.user as { orgId: string };
    return this.tasks.list({ orgId, projectId, status, assigneeId, page: page ? parseInt(page, 10) : undefined, limit: limit ? parseInt(limit, 10) : undefined, priority, search, sort });
  }

  @Post()
  @Roles('ADMIN', 'MANAGER', 'MEMBER', 'OWNER')
  async create(@Req() req: any, @Body() dto: CreateTaskDto) {
    const { userId, orgId } = req.user as { userId: string; orgId: string };
    return this.tasks.create(orgId, userId, dto);
  }

  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    const { userId, orgId, role } = req.user as { userId: string; orgId: string; role: string };
    return this.tasks.update(orgId, userId, id, dto, role);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const { userId, orgId, role } = req.user as { userId: string; orgId: string; role: string };
    return this.tasks.remove(orgId, userId, id, role);
  }
}



