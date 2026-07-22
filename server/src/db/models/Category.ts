// db/models/Category.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, BelongsToMany } from "sequelize-typescript";
import Vendor from "./Vendor";
import VendorCategory from "./VendorCategory";
import PurchaseRequest from "./PurchaseRequest";
import PurchaseRequestCategory from "./PurchaseRequestCategory";

export interface ICategoryAttributes {
  name: string;
  description?: string;
}

@Table({ tableName: "categories", timestamps: true, paranoid: true })
export default class Category extends Model<Category, ICategoryAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  declare name: string;

  @AutoMap()
  @Column(DataType.TEXT)
  declare description?: string;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;

  @BelongsToMany(() => Vendor, () => VendorCategory)
  declare vendors: Vendor[];

  @BelongsToMany(() => PurchaseRequest, () => PurchaseRequestCategory)
  declare purchaseRequests: PurchaseRequest[];
}