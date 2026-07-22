import { AutoMap } from "@automapper/classes";

export class SendMessageDto {
  @AutoMap()
  negotiationRoomId!: number;

  @AutoMap()
  message!: string;
}