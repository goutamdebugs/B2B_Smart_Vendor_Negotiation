// src/db/models/Payment.ts
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo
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
  status?: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
  stripePaymentIntentId: string;
  stripeSessionId?: string;
  paymentMethod?: string;
  receiptUrl?: string;
  metadata?: object;
}

@Table({ tableName: "payments", timestamps: true })
export default class Payment extends Model<Payment, IPaymentAttributes> {
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: number;

  @ForeignKey(() => Order)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare orderId: number;

  @ForeignKey(() => Buyer)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare buyerId: number;

  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare vendorId: number;

  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false })
  declare amount: number;

  @Column({ type: DataType.STRING(3), defaultValue: 'usd' })
  declare currency: string;

  @Column({
    type: DataType.ENUM('pending', 'processing', 'succeeded', 'failed', 'refunded'),
    defaultValue: 'pending'
  })
  declare status: string;

  @Column(DataType.STRING)
  declare stripePaymentIntentId: string;

  @Column(DataType.STRING)
  declare stripeSessionId?: string;

  @Column(DataType.STRING)
  declare paymentMethod?: string;

  @Column(DataType.TEXT)
  declare receiptUrl?: string;

  @Column(DataType.JSONB)
  declare metadata?: object;

  // Timestamps
  declare createdAt: Date;
  declare updatedAt: Date;

  // Associations
  @BelongsTo(() => Order)
  declare order: Order;

  @BelongsTo(() => Buyer)
  declare buyer: Buyer;

  @BelongsTo(() => Vendor)
  declare vendor: Vendor;
}