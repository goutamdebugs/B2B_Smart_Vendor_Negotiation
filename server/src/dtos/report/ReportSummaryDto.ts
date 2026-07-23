import { AutoMap } from "@automapper/classes";

export class ReportSummaryDto {
  @AutoMap()
  totalSales!: number;

  @AutoMap()
  totalOrders!: number;

  @AutoMap()
  averageOrderValue!: number;

  @AutoMap()
  periodStart!: Date;

  @AutoMap()
  periodEnd!: Date;

  @AutoMap()
  bestCategory!: string;

  @AutoMap()
  growthPercentage!: number | null;
}