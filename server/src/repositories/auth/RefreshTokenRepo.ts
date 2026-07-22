// src/repositories/auth/RefreshTokenRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import RefreshToken from "../../db/models/RefreshToken";
import { Op } from "sequelize";

export class RefreshTokenRepo extends BaseRepo<RefreshToken> {
  constructor() {
    super(RefreshToken);
  }

  async findByToken(token: string): Promise<RefreshToken | null> {
    return this.model.findOne({ where: { token } });
  }

  async revokeToken(token: string): Promise<void> {
    await this.model.update({ revoked: true }, { where: { token } });
  }

  async revokeAllUserTokens(userType: string, userId: number): Promise<void> {
    await this.model.update(
      { revoked: true },
      { where: { userType, userId, revoked: false } }
    );
  }

  async deleteExpired(): Promise<number> {
    return this.model.destroy({
      where: { expiresAt: { [Op.lt]: new Date() } }
    });
  }
}