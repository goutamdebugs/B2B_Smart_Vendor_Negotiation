// db/models/AuditLog.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model } from "sequelize-typescript";

export interface IAuditLogAttributes {
  entityType: string;
  entityId: number;
  action: string;
  performedByType: "buyer" | "vendor" | "system";
  performedById?: number;
  changes?: object;
}

@Table({ tableName: "audit_logs", timestamps: true, updatedAt: false })
export default class AuditLog extends Model<AuditLog, IAuditLogAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare entityType: string;

  @AutoMap()
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare entityId: number;

  @AutoMap()
  @Column({ type: DataType.STRING, allowNull: false })
  declare action: string;

  @AutoMap()
  @Column({ type: DataType.ENUM("buyer", "vendor", "system"), allowNull: false })
  declare performedByType: string;

  @AutoMap()
  @Column({ type: DataType.INTEGER })
  declare performedById?: number;

  @AutoMap()
  @Column({ type: DataType.JSONB })
  declare changes?: object;

  declare createdAt: Date;
}