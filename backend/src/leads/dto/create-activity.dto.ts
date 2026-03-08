import { IsEnum, IsString } from 'class-validator';
import { ActivityType } from '../../generated/prisma/enums.js';

export class CreateActivityDto {
  @IsEnum(ActivityType)
  type!: ActivityType;

  @IsString()
  content!: string;
}
