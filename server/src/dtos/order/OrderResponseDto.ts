import { AutoMap } from "@automapper/classes";
import { QuoteResponseDto } from "../quote/QuoteResponseDto";

export class OrderResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  quoteId!: number;

  @AutoMap()
  buyerId!: number;

  @AutoMap()
  vendorId!: number;

  @AutoMap()
  orderNumber!: string;

  @AutoMap()
  totalAmount!: number;

  @AutoMap()
  status!: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap(() => QuoteResponseDto)
  quote?: QuoteResponseDto;
}