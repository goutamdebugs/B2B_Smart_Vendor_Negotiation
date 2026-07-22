import { AutoMap } from "@automapper/classes";
import { QuoteResponseDto } from "../quote/QuoteResponseDto";
import { BuyerResponseDto } from "../buyer/BuyerResponseDto";
import { VendorResponseDto } from "../vendor/VendorResponseDto";

export class NegotiationRoomResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  quoteId!: number;

  @AutoMap()
  buyerId!: number;

  @AutoMap()
  vendorId!: number;

  @AutoMap()
  status!: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap(() => QuoteResponseDto)
  quote?: QuoteResponseDto;

  @AutoMap(() => BuyerResponseDto)
  buyer?: BuyerResponseDto;

  @AutoMap(() => VendorResponseDto)
  vendor?: VendorResponseDto;
}