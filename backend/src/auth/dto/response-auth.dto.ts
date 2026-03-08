import { Expose, Type } from 'class-transformer';

export class UserPayloadDto {
  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  isAdmin: boolean;
}

export class ResponseAuthDto {
  @Expose()
  access_token: string;

  @Expose()
  @Type(() => UserPayloadDto)
  user: UserPayloadDto;
}
