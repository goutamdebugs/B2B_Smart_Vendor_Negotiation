import { AutoMap } from "@automapper/classes";

export class CreatePaymentIntentDto {
  @AutoMap()
  orderId!: number;
}