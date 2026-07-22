// db/models/RefreshToken.ts
import { AutoMap } from "@automapper/classes";
import { Table, Column, DataType, Model, Index } from "sequelize-typescript";

export interface IRefreshTokenAttributes {
  userType: "buyer" | "vendor";
  userId: number;
  token: string;
  expiresAt: Date;
  revoked?: boolean;
}

@Table({ tableName: "refresh_tokens", timestamps: true, updatedAt: false })
export default class RefreshToken extends Model<RefreshToken, IRefreshTokenAttributes> {
  @AutoMap()
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @AutoMap()
  @Column({ type: DataType.ENUM("buyer", "vendor"), allowNull: false })
  declare userType: string;

  @AutoMap()
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare userId: number;

  @AutoMap()
  @Index
  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  declare token: string;

  @AutoMap()
  @Column({ type: DataType.DATE, allowNull: false })
  declare expiresAt: Date;

  @AutoMap()
  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  declare revoked: boolean;

  declare createdAt: Date;
}