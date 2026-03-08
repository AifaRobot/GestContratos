import { Expose, Type } from 'class-transformer';

export class ResponseLeadActivityDto {
  @Expose() id!: number;
  @Expose() leadId!: number;
  @Expose() type!: string;
  @Expose() content!: string;
  @Expose() createdByUserId!: number;
  @Expose() createdAt!: Date;
}

export class ResponseLeadDto {
  @Expose() id!: number;
  @Expose() fullName!: string;
  @Expose() company!: string | null;
  @Expose() email!: string | null;
  @Expose() phone!: string | null;
  @Expose() stage!: string;
  @Expose() score!: number | null;
  @Expose() scoreReason!: string | null;
  @Expose() notes!: string | null;
  @Expose() isDeleted!: boolean;
  @Expose() assignedUserId!: number | null;
  @Expose() createdAt!: Date;
  @Expose() updatedAt!: Date;

  @Expose()
  @Type(() => ResponseLeadActivityDto)
  activities?: ResponseLeadActivityDto[];
}
