// db/models/NegotiationMessage.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, ForeignKey, BelongsTo } from "sequelize-typescript";
import NegotiationRoom from "./NegotiationRoom";

export enum SenderType {
  BUYER = "buyer",
  VENDOR = "vendor"
}

export interface INegotiationMessageAttributes {
  negotiationRoomId: number;
  senderType: SenderType;
  senderId: number;
  message: string;
  readAt?: Date;
}

@Table({ tableName: "negotiation_messages", timestamps: true })
export default class NegotiationMessage extends Model<NegotiationMessage, INegotiationMessageAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => NegotiationRoom)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare negotiationRoomId: number;

  @AutoMap()
  @Column({ type: DataType.ENUM(...Object.values(SenderType)), allowNull: false })
  declare senderType: SenderType;

  @AutoMap()
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare senderId: number;

  @AutoMap()
  @Column({ type: DataType.TEXT, allowNull: false })
  declare message: string;

  @AutoMap()
  @Column({ type: DataType.DATE })
  declare readAt?: Date;

  declare createdAt: Date;

  @BelongsTo(() => NegotiationRoom)
  declare negotiationRoom: NegotiationRoom;
}