import { AutoMap } from "@automapper/classes";
import { VendorSalesReportDto } from "../report/VendorSalesReportDto";

export class EmailRequestDto {
  @AutoMap()
  to!: string;

  @AutoMap()
  subject!: string;

  @AutoMap()
  template!: 'monthly_report' | 'weekly_report' | 'custom_report';

  @AutoMap(() => VendorSalesReportDto)
  data!: VendorSalesReportDto;

  @AutoMap()
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}