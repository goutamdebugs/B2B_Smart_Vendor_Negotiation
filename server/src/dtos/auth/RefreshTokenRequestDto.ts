import { AutoMap } from "@automapper/classes";

export class RefreshTokenRequestDto {
  @AutoMap()
  refreshToken!: string;
}