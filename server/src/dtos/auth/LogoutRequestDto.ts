import { AutoMap } from "@automapper/classes";

export class LogoutRequestDto {
  @AutoMap()
  refreshToken!: string;
}