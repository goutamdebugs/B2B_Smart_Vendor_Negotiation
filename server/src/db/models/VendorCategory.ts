// db/models/VendorCategory.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, ForeignKey } from "sequelize-typescript";
import Vendor from "./Vendor";
import Category from "./Category";

@Table({ tableName: "vendor_categories", timestamps: false })
export default class VendorCategory extends Model {
  @AutoMap()
  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, primaryKey: true })
  declare vendorId: number;

  @AutoMap()
  @ForeignKey(() => Category)
  @Column({ type: DataType.INTEGER, primaryKey: true })
  declare categoryId: number;
}