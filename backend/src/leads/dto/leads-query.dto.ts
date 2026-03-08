import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination.js';
import { LeadStage } from '../../generated/prisma/enums.js';
import { Transform } from 'class-transformer';

export class LeadsQueryDto extends PaginationQueryDto {
  @IsEnum(LeadStage)
  @IsOptional()
  stage?: LeadStage;

  @IsString()
  @IsOptional()
  search?: string;

  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  @IsOptional()
  isDeleted?: boolean;
}
