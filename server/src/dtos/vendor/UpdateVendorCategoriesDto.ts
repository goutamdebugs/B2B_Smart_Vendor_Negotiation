import { AutoMap } from "@automapper/classes";

export class UpdateVendorCategoriesDto {
  @AutoMap()
  categoryIds!: number[];
}