import { AutoMap } from "@automapper/classes";

export class VendorLoginRequestDto {
  @AutoMap()
  email!: string;

  @AutoMap()
  password!: string;
}