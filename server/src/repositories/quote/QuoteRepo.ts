// src/repositories/quote/QuoteRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import Quote from "../../db/models/Quote";
import { Transaction } from "sequelize";

export class QuoteRepo extends BaseRepo<Quote> {
  constructor() {
    super(Quote);
  }

  async findByIdWithDetails(id: number): Promise<Quote | null> {
    return this.model.findByPk(id, {
      include: ['vendor', 'purchaseRequest']
    });
  }

  async findByPurchaseRequestId(purchaseRequestId: number): Promise<Quote[]> {
    return this.model.findAll({
      where: { purchaseRequestId },
      include: ['vendor'],
      order: [['createdAt', 'DESC']]
    });
  }

  async updateStatus(id: number, status: string, transaction?: Transaction): Promise<void> {
    await this.model.update({ status: status as any }, { where: { id }, transaction });
  }

  async findSelectedQuote(purchaseRequestId: number): Promise<Quote | null> {
    return this.model.findOne({
      where: { purchaseRequestId, status: 'selected' },
      include: ['vendor', 'purchaseRequest']
    });
  }

  async findByVendorId(vendorId: number): Promise<Quote[]> {
    return this.model.findAll({
      where: { vendorId },
      order: [['createdAt', 'DESC']] 
    });
  }
  
  async findQuoteForAuth(quoteId: number): Promise<Quote | null> {
    return Quote.findByPk(quoteId, {
      include: ['purchaseRequest'] 
    });
  }


}