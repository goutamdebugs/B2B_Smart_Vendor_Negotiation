import { AutoMap } from "@automapper/classes";

export interface ITokenResponseDto {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class TokenResponseDto implements ITokenResponseDto {
  @AutoMap()
  accessToken!: string;

  @AutoMap()
  refreshToken!: string;

  @AutoMap()
  expiresIn!: number;
}