// src/repositories/purchaseRequest/PurchaseRequestRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import PurchaseRequest from "../../db/models/PurchaseRequest";
import { Transaction } from "sequelize";

export class PurchaseRequestRepo extends BaseRepo<PurchaseRequest> {
  constructor() {
    super(PurchaseRequest);
  }

  async findByIdWithDetails(id: number): Promise<PurchaseRequest | null> {
    return this.model.findByPk(id, {
      include: ['buyer', 'categories']
    });
  }

  async findAllForBuyer(buyerId: number): Promise<PurchaseRequest[]> {
    return this.model.findAll({
      where: { buyerId },
      include: ['categories'],
      order: [['createdAt', 'DESC']]
    });
  }

  async createWithCategories(
    data: any,
    categoryIds: number[],
    transaction?: Transaction
  ): Promise<PurchaseRequest> {
    const purchaseRequest = await this.model.create(data, { transaction });
    await (purchaseRequest as any).setCategories(categoryIds, { transaction });
    return purchaseRequest;
  }

  async updateStatus(id: number, status: string, transaction?: Transaction): Promise<void> {
    await this.model.update({ status: status as any }, { where: { id }, transaction });
  }

  public async findAllOpen(): Promise<PurchaseRequest[]> {
    return await PurchaseRequest.findAll({
      where: {
        status: "open", 
      },
      order: [["createdAt", "DESC"]], 
    });
  }
}
