// // db/models/Company.ts
// import { AutoMap } from "@automapper/classes";
// import { Table, Column, DataType, Model, HasMany } from "sequelize-typescript";
// import Buyer from "./Buyer";

// export interface ICompanyAttributes {
//   name: string;
//   address?: string;
//   contactEmail?: string;
//   phone?: string;
// }

// @Table({ tableName: "companies", timestamps: true, paranoid: true })
// export default class Company extends Model<Company, ICompanyAttributes> {
//   @AutoMap()
//   @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
//   declare id: number;

//   @AutoMap()
//   @Column({ type: DataType.STRING, allowNull: false })
//   declare name: string;

//   @AutoMap()
//   @Column(DataType.TEXT)
//   declare address?: string;

//   @AutoMap()
//   @Column({ type: DataType.STRING, validate: { isEmail: true } })
//   declare contactEmail?: string;

//   @AutoMap()
//   @Column(DataType.STRING)
//   declare phone?: string;

//   // Timestamps
//   declare createdAt: Date;
//   declare updatedAt: Date;
//   declare deletedAt: Date;

//   // Associations
//   @HasMany(() => Buyer)
//   declare buyers: Buyer[];
// }