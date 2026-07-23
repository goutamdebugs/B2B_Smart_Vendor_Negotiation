// db/models/PurchaseRequestCategory.ts
import { Table, Column, DataType, Model, ForeignKey, BelongsTo } from "sequelize-typescript";
import PurchaseRequest from "./PurchaseRequest";
import Category from "./Category";

@Table({ tableName: "purchase_request_categories", timestamps: false })
export default class PurchaseRequestCategory extends Model {
  @ForeignKey(() => PurchaseRequest)
  @Column({ type: DataType.INTEGER, primaryKey: true })
  declare purchaseRequestId: number;

  @ForeignKey(() => Category)
  @Column({ type: DataType.INTEGER, primaryKey: true })
  declare categoryId: number;

   @BelongsTo(() => PurchaseRequest)
  declare purchaseRequest: PurchaseRequest;

    @BelongsTo(() => Category)
  declare category: Category;

}