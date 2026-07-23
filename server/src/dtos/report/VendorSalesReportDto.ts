import { AutoMap } from "@automapper/classes";

export class VendorSalesReportDto {
  @AutoMap()
  vendorId!: number;

  @AutoMap()
  vendorEmail!: string;

  @AutoMap()
  vendorName!: string;

  @AutoMap()
  reportPeriod!: Date;

  @AutoMap()
  totalSales!: number;

  @AutoMap()
  totalOrders!: number;

  @AutoMap()
  averageOrderValue!: number;

  @AutoMap()
  categoryBreakdown!: Record<string, number>;

  @AutoMap()
  bestCategory!: string;

  @AutoMap()
  bestCategorySales!: number;

  @AutoMap()
  growthPercentage!: number | null;

  @AutoMap()
  previousMonthSales!: number | null;

  @AutoMap()
  reportGeneratedAt!: Date;
}