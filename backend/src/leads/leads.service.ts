import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import type { FastifyRequest } from 'fastify';
import { ActivityType } from '../generated/prisma/enums.js';
import { prismaPaginate } from '../common/pagination.js';
import { PrismaService } from '../prisma.service.js';
import { CreateActivityDto } from './dto/create-activity.dto.js';
import { CreateLeadDto } from './dto/create-lead.dto.js';
import { LeadsQueryDto } from './dto/leads-query.dto.js';
import { ResponseLeadActivityDto, ResponseLeadDto } from './dto/response-lead.dto.js';
import { UpdateLeadDto } from './dto/update-lead.dto.js';
import { UpdateStageDto } from './dto/update-stage.dto.js';

@Injectable({ scope: Scope.REQUEST })
export class LeadsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    const user: any = (this.req as any).user;
    return Number(user?.sub ?? user?.id ?? user?.userId);
  }

  async create(dto: CreateLeadDto) {
    const lead = await this.prisma.lead.create({
      data: { ...dto, assignedUserId: this.userId },
      include: { activities: true },
    });
    return plainToInstance(ResponseLeadDto, lead, { excludeExtraneousValues: true });
  }

  async findAll(query: LeadsQueryDto) {
    const { page = 1, limit = 20, stage, search, isDeleted } = query;

    const where: any = { isDeleted: isDeleted ?? false };
    if (stage) where.stage = stage;
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const { items, pagination } = await prismaPaginate<any>({
      prismaClient: this.prisma,
      model: this.prisma.lead,
      where,
      include: { activities: { orderBy: { createdAt: 'desc' }, take: 5 } },
      page,
      limit,
      orderBy: { createdAt: 'desc' },
    });

    const leads = plainToInstance(ResponseLeadDto, items, { excludeExtraneousValues: true });
    return { leads, pagination };
  }

  async findOne(id: number) {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      include: { activities: { orderBy: { createdAt: 'desc' } } },
    });
    if (!lead) throw new NotFoundException('Lead not found');
    return plainToInstance(ResponseLeadDto, lead, { excludeExtraneousValues: true });
  }

  async update(id: number, dto: UpdateLeadDto) {
    await this.ensureExists(id);
    const lead = await this.prisma.lead.update({
      where: { id },
      data: dto,
      include: { activities: { orderBy: { createdAt: 'desc' }, take: 5 } },
    });
    return plainToInstance(ResponseLeadDto, lead, { excludeExtraneousValues: true });
  }

  async updateStage(id: number, dto: UpdateStageDto) {
    await this.ensureExists(id);
    const lead = await this.prisma.lead.update({
      where: { id },
      data: { stage: dto.stage },
    });

    // Register automatic stage-change activity
    await this.prisma.leadActivity.create({
      data: {
        leadId: id,
        type: ActivityType.STAGE_CHANGE,
        content: `Stage changed to ${dto.stage}`,
        createdByUserId: this.userId,
      },
    });

    return plainToInstance(ResponseLeadDto, lead, { excludeExtraneousValues: true });
  }

  async remove(id: number) {
    await this.ensureExists(id);
    const lead = await this.prisma.lead.update({
      where: { id },
      data: { isDeleted: true },
    });
    return plainToInstance(ResponseLeadDto, lead, { excludeExtraneousValues: true });
  }

  async getActivities(leadId: number) {
    await this.ensureExists(leadId);
    const activities = await this.prisma.leadActivity.findMany({
      where: { leadId },
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseLeadActivityDto, activities, { excludeExtraneousValues: true });
  }

  async addActivity(leadId: number, dto: CreateActivityDto) {
    await this.ensureExists(leadId);
    const activity = await this.prisma.leadActivity.create({
      data: { leadId, type: dto.type, content: dto.content, createdByUserId: this.userId },
    });
    return plainToInstance(ResponseLeadActivityDto, activity, { excludeExtraneousValues: true });
  }

  private async ensureExists(id: number) {
    const exists = await this.prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Lead not found');
  }
}
