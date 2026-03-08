import { IsEnum } from 'class-validator';
import { LeadStage } from '../../generated/prisma/enums.js';

export class UpdateStageDto {
  @IsEnum(LeadStage)
  stage!: LeadStage;
}
