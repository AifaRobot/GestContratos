import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateActivityDto } from './dto/create-activity.dto.js';
import { CreateLeadDto } from './dto/create-lead.dto.js';
import { LeadsQueryDto } from './dto/leads-query.dto.js';
import { UpdateLeadDto } from './dto/update-lead.dto.js';
import { UpdateStageDto } from './dto/update-stage.dto.js';
import { LeadsService } from './leads.service.js';

@UseGuards(JwtAuthGuard)
@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  create(@Body() dto: CreateLeadDto) {
    return this.leadsService.create(dto);
  }

  @Get()
  findAll(@Query() query: LeadsQueryDto) {
    return this.leadsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leadsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLeadDto) {
    return this.leadsService.update(+id, dto);
  }

  @Patch(':id/stage')
  updateStage(@Param('id') id: string, @Body() dto: UpdateStageDto) {
    return this.leadsService.updateStage(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leadsService.remove(+id);
  }

  @Get(':id/activities')
  getActivities(@Param('id') id: string) {
    return this.leadsService.getActivities(+id);
  }

  @Post(':id/activities')
  addActivity(@Param('id') id: string, @Body() dto: CreateActivityDto) {
    return this.leadsService.addActivity(+id, dto);
  }
}
