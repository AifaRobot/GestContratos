import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateContractDto {
  @IsInt()
  leadId!: number;

  @IsInt()
  @IsOptional()
  templateId?: number;

  @IsString()
  @IsOptional()
  generatedContent?: string;
}
