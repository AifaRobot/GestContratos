import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { LeadStage } from '../../generated/prisma/enums.js';

const emptyToUndefined = () => Transform(({ value }) => (value === '' ? undefined : value));

export class CreateLeadDto {
  @IsString()
  fullName!: string;

  @emptyToUndefined()
  @IsString()
  @IsOptional()
  company?: string;

  @emptyToUndefined()
  @IsEmail()
  @IsOptional()
  email?: string;

  @emptyToUndefined()
  @IsString()
  @IsOptional()
  phone?: string;

  @IsEnum(LeadStage)
  @IsOptional()
  stage?: LeadStage;

  @emptyToUndefined()
  @IsString()
  @IsOptional()
  notes?: string;
}
