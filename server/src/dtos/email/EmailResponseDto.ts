
import { AutoMap } from "@automapper/classes";

export class EmailResponseDto {
  @AutoMap()
  success!: boolean;

  @AutoMap()
  messageId?: string;

  @AutoMap()
  error?: string;

  @AutoMap()
  sentAt!: Date;
}