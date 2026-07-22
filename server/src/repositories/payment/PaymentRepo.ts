import { BaseRepo } from "../BaseRepo";
import Payment from "../../db/models/Payment";
import { Transaction } from "sequelize";

export class PaymentRepo extends BaseRepo<Payment> {
  constructor() {
    super(Payment);
  }

  async findByOrderId(orderId: number): Promise<Payment | null> {
    return this.model.findOne({ where: { orderId } });
  }

  async findByPaymentIntentId(piId: string): Promise<Payment | null> {
    return this.model.findOne({ where: { stripePaymentIntentId: piId } });
  }

  async createPayment(data: any, transaction?: Transaction): Promise<Payment> {
    return this.model.create(data, { transaction });
  }

  async updateStatusByPaymentIntentId(
    piId: string,
    status: string,
    extraFields: any = {},
    transaction?: Transaction
  ): Promise<void> {
    await this.model.update(
      { status, ...extraFields },
      { where: { stripePaymentIntentId: piId }, transaction }
    );
  }

async findBySessionId(sessionId: string): Promise<Payment | null> {
  return this.model.findOne({ where: { stripeSessionId: sessionId } });
}

async updateStatusBySessionId(
  sessionId: string,
  status: string,
  extraFields: any = {},
  transaction?: Transaction
): Promise<void> {
  await this.model.update(
    { status, ...extraFields },
    { where: { stripeSessionId: sessionId }, transaction }
  );
}
}