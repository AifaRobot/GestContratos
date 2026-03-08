import { Body, Controller, Get, Param, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ContractsService } from './contracts.service.js';
import { CreateContractDto } from './dto/create-contract.dto.js';
import { CreateTemplateDto } from './dto/create-template.dto.js';
import { UpdateTemplateDto } from './dto/update-template.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  // ── Contracts ──────────────────────────────────────────────────────────────

  @Post()
  create(@Body() dto: CreateContractDto) {
    return this.contractsService.create(dto);
  }

  @Get()
  findAll(@Query('leadId') leadId?: string) {
    return this.contractsService.findAll(leadId ? +leadId : undefined);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contractsService.findOne(+id);
  }

  @Post('generate/:leadId')
  generateFromLead(
    @Param('leadId') leadId: string,
    @Query('templateId') templateId?: string,
  ) {
    return this.contractsService.generateFromLead(+leadId, templateId ? +templateId : undefined);
  }

  @Get(':id/pdf')
  async downloadPdf(@Param('id') id: string, @Res() reply: FastifyReply) {
    const buffer = await this.contractsService.getPdfBuffer(+id);
    reply
      .header('Content-Type', 'application/pdf')
      .header('Content-Disposition', `attachment; filename="contract-${id}.pdf"`)
      .send(buffer);
  }

  // ── Templates ──────────────────────────────────────────────────────────────

  @Post('templates')
  createTemplate(@Body() dto: CreateTemplateDto) {
    return this.contractsService.createTemplate(dto);
  }

  @Get('templates')
  findAllTemplates() {
    return this.contractsService.findAllTemplates();
  }

  @Patch('templates/:id')
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateTemplateDto) {
    return this.contractsService.updateTemplate(+id, dto);
  }
}
