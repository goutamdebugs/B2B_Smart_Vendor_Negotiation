// db/models/Vendor.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, BelongsToMany } from "sequelize-typescript";
import Category from "./Category";
import VendorCategory from "./VendorCategory";

export interface IVendorAttributes {
  companyName: string;
  contactPerson: string;
  email: string;
  passwordHash: string;
  phone?: string;
  address?: string;
  isActive?: boolean;
}

@Table({ tableName: "vendors", timestamps: true, paranoid: true })
export default class Vendor extends Model<Vendor, IVendorAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare companyName: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare contactPerson: string;

  @AutoMap()
  @Column({ type: DataType.STRING, unique: true, allowNull: false, validate: { isEmail: true } })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare passwordHash: string;

  @AutoMap()
  @Column(DataType.STRING)
  declare phone?: string;

  @AutoMap()
  @Column(DataType.TEXT)
  declare address?: string;

  @AutoMap()
  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare isActive: boolean;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;

  @BelongsToMany(() => Category, () => VendorCategory)
  declare categories: Category[];
}