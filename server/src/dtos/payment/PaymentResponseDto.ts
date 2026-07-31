import { AutoMap } from "@automapper/classes";
import type { IPaymentAttributes } from "../../db/models/Payment";

export class PaymentResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  orderId!: number;

  @AutoMap()
  buyerId!: number;

  @AutoMap()
  vendorId!: number;

  @AutoMap()
  amount!: number;

  @AutoMap()
  currency!: string;

  @AutoMap()
  status!: NonNullable<IPaymentAttributes["status"]>;

  @AutoMap()
  stripePaymentIntentId?: string;

  @AutoMap()
  stripeSessionId?: string;

  @AutoMap()
  paymentMethod?: string;

  @AutoMap()
  receiptUrl?: string;

  @AutoMap()
  checkoutUrl?: string;

  @AutoMap()
  refundId?: string;

  @AutoMap()
  refundStatus?: NonNullable<IPaymentAttributes["refundStatus"]>;

  @AutoMap()
  refundAmount?: number;

  @AutoMap()
  createdAt!: string;

  @AutoMap()
  updatedAt!: string;
}