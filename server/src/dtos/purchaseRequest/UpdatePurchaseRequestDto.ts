import { AutoMap } from "@automapper/classes";

export class UpdatePurchaseRequestDto {
  @AutoMap()
  title?: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  quantity?: number;

  @AutoMap()
  unit?: string;

  @AutoMap()
  requiredByDate?: Date;

  @AutoMap()
  categoryIds?: number[];
}