import { Expose } from 'class-transformer';

export class ResponseUserDto {
  @Expose()
  public id!: number;

  @Expose()
  public username!: string;

  @Expose()
  public email!: string;

  @Expose()
  public isBanned!: boolean;

  @Expose()
  public createdAt!: Date;

  @Expose()
  public updatedAt!: Date;
}