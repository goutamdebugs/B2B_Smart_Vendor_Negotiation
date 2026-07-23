// db/models/VendorSalesReport.ts
import { AutoMap } from "@automapper/classes";
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo
} from "sequelize-typescript";
import Vendor from "./Vendor";

export interface IVendorSalesReportAttributes {
  vendorId: number;
  reportMonth: Date;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  categoryBreakdown: Record<string, number>;
  bestCategory: string;
  bestCategorySales: number;
  growthPercentage: number | null;
  previousMonthSales: number | null;
  reportGeneratedAt: Date;
  emailSentAt?: Date | null;
  emailStatus?: 'pending' | 'sent' | 'failed';
}

@Table({ 
  tableName: "vendor_sales_reports", 
  timestamps: true, 
  paranoid: false 
})
export default class VendorSalesReport extends Model<VendorSalesReport, IVendorSalesReportAttributes> {
  @AutoMap(() => Number)
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap(() => Number)
  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare vendorId: number;

  @AutoMap(() => Date)
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare reportMonth: Date;  // e.g., '2026-07-01' for July 2026

  @AutoMap(() => Number)
  @Column({ type: DataType.DECIMAL(15, 2), allowNull: false, defaultValue: 0 })
  declare totalSales: number;

  @AutoMap(() => Number)
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare totalOrders: number;

  @AutoMap(() => Number)
  @Column({ type: DataType.DECIMAL(15, 2), allowNull: false, defaultValue: 0 })
  declare averageOrderValue: number;

  @AutoMap(() => Object)
  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: {} })
  declare categoryBreakdown: Record<string, number>;

  @AutoMap(() => String)
  @Column({ type: DataType.STRING, allowNull: false })
  declare bestCategory: string;

  @AutoMap(() => Number)
  @Column({ type: DataType.DECIMAL(15, 2), allowNull: false, defaultValue: 0 })
  declare bestCategorySales: number;

  @AutoMap(() => Number)
  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare growthPercentage: number | null;

  @AutoMap(() => Number)
  @Column({ type: DataType.DECIMAL(15, 2), allowNull: true })
  declare previousMonthSales: number | null;

  @AutoMap(() => Date)
  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  declare reportGeneratedAt: Date;

  @AutoMap(() => Date)
  @Column({ type: DataType.DATE, allowNull: true })
  declare emailSentAt: Date | null;

  @AutoMap(() => String)
  @Column({ 
    type: DataType.ENUM('pending', 'sent', 'failed'), 
    defaultValue: 'pending' 
  })
  declare emailStatus: 'pending' | 'sent' | 'failed';

  @AutoMap(() => Date)
  declare createdAt: Date;

  declare updatedAt: Date;

  @BelongsTo(() => Vendor)
  declare vendor: Vendor;
}