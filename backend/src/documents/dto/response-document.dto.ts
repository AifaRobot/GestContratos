import { Expose } from 'class-transformer';

export class ResponseDocumentDto {
  @Expose() id!: number;
  @Expose() name!: string;
  @Expose() originalName!: string;
  @Expose() mimeType!: string;
  @Expose() size!: number;
  @Expose() storageUrl!: string;
  @Expose() status!: string;
  @Expose() uploadedByUserId!: number;
  @Expose() createdAt!: Date;
  @Expose() updatedAt!: Date;
}
