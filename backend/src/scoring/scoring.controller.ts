import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ScoringService } from './scoring.service.js';

@UseGuards(JwtAuthGuard)
@Controller('scoring')
export class ScoringController {
  constructor(private readonly scoringService: ScoringService) {}

  @Post(':leadId')
  scoreLead(@Param('leadId') leadId: string) {
    return this.scoringService.scoreLead(+leadId);
  }
}
