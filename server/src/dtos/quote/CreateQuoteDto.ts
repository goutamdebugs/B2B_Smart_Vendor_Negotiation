import { AutoMap } from "@automapper/classes";

export class CreateQuoteDto {
  @AutoMap()
  purchaseRequestId!: number;

  @AutoMap()
  price!: number;

  @AutoMap()
  deliveryTerms?: string;

  @AutoMap()
  remarks?: string;
}