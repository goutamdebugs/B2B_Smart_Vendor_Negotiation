// db/models/Document.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, ForeignKey, BelongsTo } from "sequelize-typescript";
import Quote from "./Quote";

export interface IDocumentAttributes {
  quoteId: number;
  fileName: string;
  filePath: string;
  uploadedByType: "buyer" | "vendor";
  uploadedById: number;
}

@Table({ tableName: "documents", timestamps: true, updatedAt: false })
export default class Document extends Model<Document, IDocumentAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Quote)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare quoteId: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare fileName: string;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare filePath: string;

  @AutoMap()
  @Column({ type: DataType.ENUM("buyer", "vendor"), allowNull: false })
  declare uploadedByType: string;

  @AutoMap()
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare uploadedById: number;

  declare createdAt: Date;

  @BelongsTo(() => Quote)
  declare quote: Quote;
}