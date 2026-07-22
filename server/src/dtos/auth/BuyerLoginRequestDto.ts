import { AutoMap } from "@automapper/classes";

export class BuyerLoginRequestDto {
  @AutoMap()
  email!: string;

  @AutoMap()
  password!: string;
}