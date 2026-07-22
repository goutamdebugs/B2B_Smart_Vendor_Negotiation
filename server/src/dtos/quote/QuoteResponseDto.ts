import { AutoMap } from "@automapper/classes";
import { VendorResponseDto } from "../vendor/VendorResponseDto";
import { PurchaseRequestResponseDto } from "../purchaseRequest/PurchaseRequestResponseDto";

export class QuoteResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  purchaseRequestId!: number;

  @AutoMap()
  vendorId!: number;

  @AutoMap()
  price!: number;

  @AutoMap()
  deliveryTerms?: string;

  @AutoMap()
  remarks?: string;

  @AutoMap()
  status!: string;

  @AutoMap()
  createdAt!: Date;

  @AutoMap(() => VendorResponseDto)
  vendor?: VendorResponseDto;

  @AutoMap(() => PurchaseRequestResponseDto)
  purchaseRequest?: PurchaseRequestResponseDto;
}