import { Expose } from 'class-transformer';

export class ResponseContractDto {
  @Expose() id!: number;
  @Expose() leadId!: number;
  @Expose() templateId!: number | null;
  @Expose() pdfUrl!: string | null;
  @Expose() status!: string;
  @Expose() generatedContent!: string | null;
  @Expose() createdByUserId!: number;
  @Expose() createdAt!: Date;
  @Expose() updatedAt!: Date;
}

export class ResponseTemplateDto {
  @Expose() id!: number;
  @Expose() name!: string;
  @Expose() description!: string | null;
  @Expose() content!: string;
  @Expose() isActive!: boolean;
  @Expose() createdByUserId!: number;
  @Expose() createdAt!: Date;
  @Expose() updatedAt!: Date;
}
