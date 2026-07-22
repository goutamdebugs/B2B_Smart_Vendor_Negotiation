// db/models/NegotiationRoom.ts
import { AutoMap } from "@automapper/classes";
import {
  Table, Column, DataType, Model, ForeignKey, BelongsTo, HasMany
} from "sequelize-typescript";
import Quote from "./Quote";
import Buyer from "./Buyer";
import Vendor from "./Vendor";
import NegotiationMessage from "./NegotiationMessage";

export enum RoomStatus {
  ACTIVE = "active",
  CLOSED = "closed"
}

export interface INegotiationRoomAttributes {
  quoteId: number;
  buyerId: number;
  vendorId: number;
  status?: RoomStatus;
}

@Table({ tableName: "negotiation_rooms", timestamps: true })
export default class NegotiationRoom extends Model<NegotiationRoom, INegotiationRoomAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @ForeignKey(() => Quote)
  @Column({ type: DataType.INTEGER, unique: true, allowNull: false })
  declare quoteId: number;

  @AutoMap()
  @ForeignKey(() => Buyer)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare buyerId: number;

  @AutoMap()
  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare vendorId: number;

  @AutoMap()
  @Column({
    type: DataType.ENUM(...Object.values(RoomStatus)),
    defaultValue: RoomStatus.ACTIVE
  })
  declare status: RoomStatus;

  declare createdAt: Date;
  declare updatedAt: Date;

  @BelongsTo(() => Quote)
  declare quote: Quote;

  @BelongsTo(() => Buyer)
  declare buyer: Buyer;

  @BelongsTo(() => Vendor)
  declare vendor: Vendor;

  @HasMany(() => NegotiationMessage)
  declare messages: NegotiationMessage[];
}