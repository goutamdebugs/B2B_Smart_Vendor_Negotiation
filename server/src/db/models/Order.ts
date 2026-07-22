// db/models/Order.ts
import { AutoMap } from "@automapper/classes";
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo
} from "sequelize-typescript";
import Quote from "./Quote";
import Buyer from "./Buyer";
import Vendor from "./Vendor";

export interface IOrderAttributes {
  quoteId: number;
  buyerId: number;
  vendorId: number;
  orderNumber: string;
  totalAmount: number;
  status: string;
}

@Table({ tableName: "orders", timestamps: true })
export default class Order extends Model<Order, IOrderAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Quote)
  @Column({ type: DataType.INTEGER, unique: true, allowNull: false })
  declare quoteId: number;

  @AutoMap()
  @ForeignKey(() => Buyer)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare buyerId: number;

  @AutoMap()
  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare vendorId: number;

  @AutoMap()
  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  declare orderNumber: string;

  @AutoMap()
  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false })
  declare totalAmount: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare status: string;

  declare createdAt: Date;
  declare updatedAt: Date;

  @BelongsTo(() => Quote)
  declare quote: Quote;

  @BelongsTo(() => Buyer)
  declare buyer: Buyer;

  @BelongsTo(() => Vendor)
  declare vendor: Vendor;
}