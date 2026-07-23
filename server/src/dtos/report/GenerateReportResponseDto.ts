// dtos/report/GenerateReportResponseDto.ts
import { AutoMap } from "@automapper/classes";
import { VendorSalesReportDto } from "./VendorSalesReportDto";

export class GenerateReportResponseDto {
  @AutoMap()
  success!: boolean;

  @AutoMap()
  downloadUrl?: string;

  @AutoMap()
  filePath?: string;

  @AutoMap()
  message?: string;

  @AutoMap(() => VendorSalesReportDto)
  data?: VendorSalesReportDto;
}