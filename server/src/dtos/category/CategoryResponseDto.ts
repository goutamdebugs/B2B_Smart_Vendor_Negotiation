import { AutoMap } from "@automapper/classes";

export class CategoryResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  name!: string;

  @AutoMap()
  description?: string;
}