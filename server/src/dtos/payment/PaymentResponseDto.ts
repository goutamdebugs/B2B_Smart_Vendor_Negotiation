import { AutoMap } from "@automapper/classes";

export class PaymentResponseDto {
  @AutoMap() 
  id!: number;
  @AutoMap() 
  orderId!: number;
  @AutoMap() buyerId!: number;
  @AutoMap() vendorId!: number;
  @AutoMap() amount!: number;
  @AutoMap() currency!: string;
  @AutoMap() status!: string;
  @AutoMap() stripePaymentIntentId?: string;
  @AutoMap() clientSecret?: string; 
  @AutoMap() receiptUrl?: string;
  @AutoMap() createdAt!: Date;
  @AutoMap() updatedAt!: Date;
  @AutoMap()  checkoutUrl?: string; 
}