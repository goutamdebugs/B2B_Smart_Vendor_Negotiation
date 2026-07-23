// db/models/PurchaseRequest.ts
import { AutoMap } from "@automapper/classes";
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo, BelongsToMany, HasMany
} from "sequelize-typescript";
import Buyer from "./Buyer";
import Category from "./Category";
import PurchaseRequestCategory from "./PurchaseRequestCategory";
import Quote from "./Quote";

export enum PurchaseRequestStatus {
  DRAFT = "draft",
  OPEN = "open",
  CLOSED = "closed",
  AWARDED = "awarded"
}

export interface IPurchaseRequestAttributes {
  buyerId: number;
  title: string;
  description?: string;
  quantity: number;
  unit: string;
  requiredByDate: Date;
  status?: PurchaseRequestStatus;
}

@Table({ tableName: "purchase_requests", timestamps: true, paranoid: true })
export default class PurchaseRequest extends Model<PurchaseRequest, IPurchaseRequestAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Buyer)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare buyerId: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare title: string;

  @AutoMap()
  @Column(DataType.TEXT)
  declare description?: string;

  @AutoMap()
  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare quantity: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare unit: string;

  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: false })
  declare requiredByDate: Date;

  @AutoMap()
  @Column({
    type: DataType.ENUM(...Object.values(PurchaseRequestStatus)),
    defaultValue: PurchaseRequestStatus.DRAFT
  })
  declare status: PurchaseRequestStatus;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;

  @BelongsTo(() => Buyer)
  declare buyer: Buyer;

  @BelongsToMany(() => Category, () => PurchaseRequestCategory)
  declare categories: Category[];

  @HasMany(() => Quote)
  declare quotes: Quote[];

  @HasMany(() => PurchaseRequestCategory)
declare purchaseRequestCategories: PurchaseRequestCategory[];
}