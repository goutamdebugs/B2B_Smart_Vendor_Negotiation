import { AutoMap } from "@automapper/classes";
import { CategoryResponseDto } from "../category/CategoryResponseDto";

export class VendorResponseDto {
  @AutoMap() id!: number;
  @AutoMap() companyName!: string;
  @AutoMap() contactPerson!: string;
  @AutoMap() email!: string;
  @AutoMap() phone?: string;
  @AutoMap() address?: string;
  @AutoMap() isActive!: boolean;
  @AutoMap() createdAt!: Date;
  

  @AutoMap(() => [CategoryResponseDto])
  categories?: CategoryResponseDto[];
}