import { AutoMap } from "@automapper/classes";

export class SelectQuoteDto {
  @AutoMap()
  quoteId!: number;
}