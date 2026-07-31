import { BaseRepo } from "../../repositories/BaseRepo"
import Order from "../../db/models/Order";
import { Transaction } from "sequelize";
export class OrderRepo extends BaseRepo<Order> {
  constructor() {
    super(Order);
  }

  async findByQuoteId(quoteId: number): Promise<Order | null> {
    return this.model.findOne({ where: { quoteId } });
  }

  async findByOrderNumber(orderNumber: string): Promise<Order | null> {
    return this.model.findOne({ where: { orderNumber } });
  }

  async findByIdWithDetails(id: number,transaction?: Transaction): Promise<Order | null> {
    return this.model.findByPk(id, {
      include: ['buyer', 'vendor', 'quote'],
      transaction
    });
  }

  async updateStatus(id: number, status: string, transaction?: Transaction): Promise<void> {
    await this.model.update({ status: status as any }, { where: { id }, transaction });
  }

  async findByBuyerId(buyerId: number): Promise<Order[]> {
  return this.model.findAll({
    where: { buyerId },
    order: [["createdAt", "DESC"]],
    include: ['quote','buyer','vendor'] 
  });
}
}