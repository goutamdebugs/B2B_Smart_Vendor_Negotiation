import { AutoMap } from "@automapper/classes";

export class RegisterBuyerRequestDto {
  @AutoMap()
  firstName!: string;

  @AutoMap()
  lastName!: string;

  @AutoMap()
  email!: string;

  @AutoMap()
  password!: string;

  @AutoMap()
  companyId!: number;
}