import { AutoMap } from "@automapper/classes";

export class RegisterVendorRequestDto {
  @AutoMap()
  companyName!: string;

  @AutoMap()
  contactPerson!: string;

  @AutoMap()
  email!: string;

  @AutoMap()
  password!: string;

  @AutoMap()
  phone?: string;

  @AutoMap()
  address?: string;
}