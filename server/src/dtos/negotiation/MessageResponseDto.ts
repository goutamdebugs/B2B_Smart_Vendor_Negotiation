import { AutoMap } from "@automapper/classes";

export class MessageResponseDto {
  @AutoMap()
  id!: number;

  @AutoMap()
  negotiationRoomId!: number;

  @AutoMap()
  senderType!: string;

  @AutoMap()
  senderId!: number;

  @AutoMap()
  message!: string;

  @AutoMap()
  readAt?: Date;

  @AutoMap()
  createdAt!: Date;
}