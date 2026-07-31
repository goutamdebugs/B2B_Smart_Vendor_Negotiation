import { Transaction } from "sequelize";
import { BaseRepo } from "../BaseRepo";
import Payment, { IPaymentAttributes } from "../../db/models/Payment";

export class PaymentRepo extends BaseRepo<Payment> {
  constructor() {
    super(Payment);
  }

  async findByOrderId(
    orderId: number,
    transaction?: Transaction
  ): Promise<Payment | null> {
    return this.model.findOne({ where: { orderId }, transaction });
  }

  async findByPaymentIntentId(
    piId: string,
    transaction?: Transaction
  ): Promise<Payment | null> {
    return this.model.findOne({
      where: { stripePaymentIntentId: piId },
      transaction,
    });
  }

  async findBySessionId(
    sessionId: string,
    transaction?: Transaction
  ): Promise<Payment | null> {
    return this.model.findOne({
      where: { stripeSessionId: sessionId },
      transaction,
    });
  }

  async createPayment(
    data: Partial<IPaymentAttributes>,
    transaction?: Transaction
  ): Promise<Payment> {
    // We typecast data as any here internally for Sequelize to accept Partial attributes without strict union complaints, 
    // but the method signature strictly enforces Partial<IPaymentAttributes> for the caller.
    return this.model.create(data as any, { transaction });
  }

  async updateStatusByPaymentIntentId(
    piId: string,
    status: NonNullable<IPaymentAttributes["status"]>,
    extraFields: Partial<IPaymentAttributes> = {},
    transaction?: Transaction
  ): Promise<void> {
    await this.model.update(
      { status, ...extraFields },
      { where: { stripePaymentIntentId: piId }, transaction }
    );
  }

  async updateStatusBySessionId(
    sessionId: string,
    status: NonNullable<IPaymentAttributes["status"]>,
    extraFields: Partial<IPaymentAttributes> = {},
    transaction?: Transaction
  ): Promise<void> {
    await this.model.update(
      { status, ...extraFields },
      { where: { stripeSessionId: sessionId }, transaction }
    );
  }

  async updateRefundInfoByPaymentIntentId(
    piId: string,
    refundId: string,
    refundStatus: NonNullable<IPaymentAttributes["refundStatus"]>,
    refundAmount: number,
    transaction?: Transaction
  ): Promise<void> {
    await this.model.update(
      { refundId, refundStatus, refundAmount },
      { where: { stripePaymentIntentId: piId }, transaction }
    );
  }

  async updateRefundInfoBySessionId(
    sessionId: string,
    refundId: string,
    refundStatus: NonNullable<IPaymentAttributes["refundStatus"]>,
    refundAmount: number,
    transaction?: Transaction
  ): Promise<void> {
    await this.model.update(
      { refundId, refundStatus, refundAmount },
      { where: { stripeSessionId: sessionId }, transaction }
    );
  }
}