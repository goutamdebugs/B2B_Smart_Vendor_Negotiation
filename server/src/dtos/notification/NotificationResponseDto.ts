import { AutoMap } from "@automapper/classes";

export class NotificationResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  recipientType!: string;

  @AutoMap()
  recipientId!: number;

  @AutoMap()
  purchaseRequestId?: number;

  @AutoMap()
  message!: string;

  @AutoMap()
  isRead!: boolean;

  @AutoMap()
  createdAt!: Date;
}