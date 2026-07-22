// src/repositories/buyer/BuyerRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import Buyer from "../../db/models/Buyer";

export class BuyerRepo extends BaseRepo<Buyer> {
  constructor() {
    super(Buyer);
  }

  async findByEmail(email: string): Promise<Buyer | null> {
    return this.model.findOne({ where: { email } });
  }

  async findByIdWithCompany(id: number): Promise<Buyer | null> {
    return this.model.findByPk(id, {
      include: ['company']
    });
  }
}