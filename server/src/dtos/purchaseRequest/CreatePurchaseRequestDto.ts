import { AutoMap } from "@automapper/classes";

export class CreatePurchaseRequestDto {
  @AutoMap()
  title!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  quantity!: number;

  @AutoMap()
  unit!: string;

  @AutoMap()
  requiredByDate!: Date; // ISO date string

  @AutoMap()
  categoryIds!: number[]; // IDs of categories
}