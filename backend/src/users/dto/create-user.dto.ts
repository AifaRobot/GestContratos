import { IsBoolean, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  // public id!: number; // id se genera en la BD, no se envía en create
  @IsString()
  @MinLength(3)
  public username!: string;

  @IsString()
  @MinLength(6)
  public password!: string;

  @IsEmail()
  public email!: string;

  @IsOptional()
  @IsBoolean()
  public isBanned?: boolean;
}
