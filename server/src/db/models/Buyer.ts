// db/models/Buyer.ts
import { AutoMap } from "@automapper/classes";
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo
} from "sequelize-typescript";
import Company from "./Company";

export interface IBuyerAttributes {
  companyId: number;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  isActive?: boolean;
}

@Table({ tableName: "buyers", timestamps: true, paranoid: true })
export default class Buyer extends Model<Buyer, IBuyerAttributes> {
  @AutoMap(() => Number) // <-- Add explicit type
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap(() => Number) // <-- Add explicit type
  @ForeignKey(() => Company)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare companyId: number;

  @AutoMap(() => String) // <-- Add explicit type
  @Column({ type: DataType.STRING, allowNull: false })
  declare firstName: string;

  @AutoMap(() => String)
  @Column({ type: DataType.STRING, allowNull: false })
  declare lastName: string;

  @AutoMap(() => String)
  @Column({ type: DataType.STRING, unique: true, allowNull: false, validate: { isEmail: true } })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare passwordHash: string; // no automap needed for password

  @AutoMap(() => Boolean)
  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare isActive: boolean;

  @AutoMap(() => Date)
  declare createdAt: Date;

  declare updatedAt: Date;
  declare deletedAt: Date;
  @BelongsTo(() => Company)
  declare company: Company;
}