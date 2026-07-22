// db/models/Quote.ts
import { AutoMap } from "@automapper/classes";
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo, HasMany
} from "sequelize-typescript";
import PurchaseRequest from "./PurchaseRequest";
import Vendor from "./Vendor";
import Document from "./Document";

export enum QuoteStatus {
  SUBMITTED = "submitted",
  SELECTED = "selected",
  REJECTED = "rejected",
  APPROVED = "approved"
}

export interface IQuoteAttributes {
  purchaseRequestId: number;
  vendorId: number;
  price: number;
  deliveryTerms?: string;
  remarks?: string;
  status?: QuoteStatus;
}

@Table({ tableName: "quotes", timestamps: true })
export default class Quote extends Model<Quote, IQuoteAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => PurchaseRequest)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare purchaseRequestId: number;

  @AutoMap()
  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare vendorId: number;

  @AutoMap()
  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false })
  declare price: number;

  @AutoMap()
  @Column(DataType.TEXT)
  declare deliveryTerms?: string;

  @AutoMap()
  @Column(DataType.TEXT)
  declare remarks?: string;

  @AutoMap()
  @Column({
    type: DataType.ENUM(...Object.values(QuoteStatus)),
    defaultValue: QuoteStatus.SUBMITTED
  })
  declare status: QuoteStatus;

  declare createdAt: Date;
  declare updatedAt: Date;

  @BelongsTo(() => PurchaseRequest)
  declare purchaseRequest: PurchaseRequest;

  @BelongsTo(() => Vendor)
  declare vendor: Vendor;

  @HasMany(() => Document)
  declare documents: Document[];
}