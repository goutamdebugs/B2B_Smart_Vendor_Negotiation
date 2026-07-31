import { AutoMap } from "@automapper/classes";
import {
  Table,
  Column,
  DataType,
  Model,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import Order from "./Order";
import Buyer from "./Buyer";
import Vendor from "./Vendor";

export interface IPaymentAttributes {
  orderId: number;
  buyerId: number;
  vendorId: number;
  amount: number;
  currency?: string;
  status?: "pending" | "processing" | "succeeded" | "failed" | "refunded";
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  paymentMethod?: string;
  receiptUrl?: string;
  metadata?: object;
  refundId?: string;
  refundStatus?: "none" | "pending" | "succeeded" | "failed";
  refundAmount?: number;
}

@Table({ tableName: "payments", timestamps: true })
export default class Payment
  extends Model<Payment, IPaymentAttributes>
  implements IPaymentAttributes
{
  @AutoMap()
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Order)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare orderId: number;

  @AutoMap()
  @ForeignKey(() => Buyer)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare buyerId: number;

  @AutoMap()
  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare vendorId: number;

  @AutoMap()
  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false })
  declare amount: number;

  @AutoMap()
  @Column({ type: DataType.STRING(3), defaultValue: "usd" })
  declare currency: string;

  @AutoMap()
  @Column({
    type: DataType.ENUM(
      "pending",
      "processing",
      "succeeded",
      "failed",
      "refunded"
    ),
    defaultValue: "pending",
  })
  declare status: "pending" | "processing" | "succeeded" | "failed" | "refunded";

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare stripePaymentIntentId?: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare stripeSessionId?: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare paymentMethod?: string;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: true })
  declare receiptUrl?: string;

  @AutoMap()
  @Column({ type: DataType.JSONB, allowNull: true })
  declare metadata?: object;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: true })
  declare refundId?: string;

  @AutoMap()
  @Column({
    type: DataType.ENUM("none", "pending", "succeeded", "failed"),
    defaultValue: "none",
  })
  declare refundStatus?: "none" | "pending" | "succeeded" | "failed";

  @AutoMap()
  @Column({ type: DataType.DECIMAL(12, 2), allowNull: true })
  declare refundAmount?: number;

  @AutoMap()
  declare createdAt: Date;

  @AutoMap()
  declare updatedAt: Date;

  @BelongsTo(() => Order)
  declare order: Order;

  @BelongsTo(() => Buyer)
  declare buyer: Buyer;

  @BelongsTo(() => Vendor)
  declare vendor: Vendor;
}