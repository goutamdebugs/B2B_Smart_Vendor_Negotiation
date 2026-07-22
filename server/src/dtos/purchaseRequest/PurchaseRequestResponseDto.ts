import { AutoMap } from "@automapper/classes";
import { CategoryResponseDto } from "../category/CategoryResponseDto";
import { BuyerResponseDto } from "../buyer/BuyerResponseDto";

export class PurchaseRequestResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  buyerId!: number;

  @AutoMap()
  title!: string;

  @AutoMap()
  description?: string;

  @AutoMap()
  quantity!: number;

  @AutoMap()
  unit!: string;

  @AutoMap()
  requiredByDate!: Date;

  @AutoMap()
  status!: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap()
  updatedAt!: Date;

  @AutoMap(() => BuyerResponseDto)
  buyer?: BuyerResponseDto;

  @AutoMap(() => [CategoryResponseDto])
  categories?: CategoryResponseDto[];
}