import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class RagHistoryItemDto {
  @IsString()
  role!: 'user' | 'assistant';

  @IsString()
  content!: string;
}

export class RagMessageDto {
  @IsString()
  question!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RagHistoryItemDto)
  @IsOptional()
  history?: RagHistoryItemDto[];
}
