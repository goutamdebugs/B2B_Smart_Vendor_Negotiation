import { AutoMap } from "@automapper/classes";

export class GenerateReportRequestDto {
  @AutoMap()
  vendorId!: number;

  @AutoMap()
  fromDate!: Date;

  @AutoMap()
  toDate!: Date;

  @AutoMap()
  format?: 'pdf' | 'excel' | 'csv';
}