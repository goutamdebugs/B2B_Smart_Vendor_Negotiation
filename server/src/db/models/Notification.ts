import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, ForeignKey } from "sequelize-typescript";

export interface INotificationAttributes {
  recipientType: "vendor" | "buyer"; // for extensibility
  recipientId: number;
  purchaseRequestId?: number;
  message: string;
  isRead?: boolean;
}

@Table({ tableName: "notifications", timestamps: true })
export default class Notification extends Model<Notification, INotificationAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.ENUM("vendor", "buyer"), allowNull: false })
  declare recipientType: string;

  @AutoMap()
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare recipientId: number;

  @AutoMap()
  @Column({ type: DataType.INTEGER })
  declare purchaseRequestId?: number;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: false })
  declare message: string;

  @AutoMap()
  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  declare isRead: boolean;

  declare createdAt: Date;
}