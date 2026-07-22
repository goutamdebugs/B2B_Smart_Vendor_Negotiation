// src/dtos/buyer/BuyerResponseDto.ts
import { AutoMap } from "@automapper/classes";

export class BuyerResponseDto {
  @AutoMap(() => Number)
  id!: number;

  @AutoMap(() => Number)
  companyId!: number;

  @AutoMap(() => String)
  firstName!: string;

  @AutoMap(() => String)
  lastName!: string;

  @AutoMap(() => String)
  email!: string;

  @AutoMap(() => Boolean)
  isActive!: boolean;

  @AutoMap(() => Date)
  createdAt!: Date;
}