import { Transaction } from "sequelize";
import Stripe from "stripe";
import { PaymentRepo } from "../../repositories/payment/PaymentRepo";
import { OrderRepo } from "../../repositories/order/OrderRepo";
import { mapper } from "../../mapper";
import { stripe } from "../../config/stripe";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { PaymentResponseDto } from "../../dtos/payment/PaymentResponseDto";
import { CreatePaymentIntentDto } from "../../dtos/payment/CreatePaymentIntentDto";
import sequelize from "../../config/database";
import Payment from "../../db/models/Payment";

export class PaymentService {
  constructor(
    private readonly paymentRepo: PaymentRepo,
    private readonly orderRepo: OrderRepo
  ) {}

  async createPaymentIntent(
    buyerId: number,
    dto: CreatePaymentIntentDto
  ): Promise<PaymentResponseDto> {
    const order = await this.orderRepo.findByIdWithDetails(dto.orderId);

    if (!order) {
      throw new UserFriendlyException("Order not found", 404);
    }
    if (order.buyerId !== buyerId) {
      throw new UserFriendlyException("Unauthorized for this order", 403);
    }
    if (order.status === "paid" || order.status === "completed") {
      throw new UserFriendlyException("Order already paid", 400);
    }

    const existing = await this.paymentRepo.findByOrderId(order.id);
    if (
      existing &&
      ["pending", "processing", "succeeded"].includes(existing.status)
    ) {
      if (existing.status === "pending" || existing.status === "processing") {
        if (existing.stripeSessionId) {
          const session = await stripe.checkout.sessions.retrieve(
            existing.stripeSessionId
          );
          if (session.url) {
            const responseDto = mapper.map(
              existing,
              Payment,
              PaymentResponseDto
            );
            responseDto.checkoutUrl = session.url;
            return responseDto;
          }
        }
      }
      if (existing.status === "succeeded") {
        throw new UserFriendlyException("Payment already completed", 400);
      }
    }

    const amountInCents = Math.round(Number(order.totalAmount) * 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Order #${order.id}`,
              description: `Payment for order ID: ${order.id}`,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment/cancel?order_id=${order.id}`,
      metadata: {
        orderId: order.id.toString(),
        buyerId: buyerId.toString(),
        vendorId: order.vendorId.toString(),
      },
    });

    const transaction: Transaction = await sequelize.transaction();
    try {
      const payment = await this.paymentRepo.createPayment(
        {
          orderId: order.id,
          buyerId: buyerId,
          vendorId: order.vendorId,
          amount: Number(order.totalAmount),
          currency: "usd",
          status: "pending",
          stripeSessionId: session.id,
          // Removed stripePaymentIntentId: "" to allow undefined/null properly
        },
        transaction
      );

      await transaction.commit();

      const response = mapper.map(payment, Payment, PaymentResponseDto);
      response.checkoutUrl = session.url ?? undefined;
      return response;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async handleWebhook(event: Stripe.Event): Promise<void> {
    const transaction = await sequelize.transaction();
    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          if (session.payment_status === "paid") {
            await this.paymentRepo.updateStatusBySessionId(
              session.id,
              "succeeded",
              {
                stripePaymentIntentId: session.payment_intent as string,
                receiptUrl: "", // Assuming empty string as placeholder, could be refined later if Receipt URL is needed
              },
              transaction
            );

            const payment = await this.paymentRepo.findBySessionId(
              session.id,
              transaction
            );
            if (payment) {
              await this.orderRepo.updateStatus(
                payment.orderId,
                "paid",
                transaction
              );
            }
          }
          break;
        }
        case "checkout.session.expired": {
          const session = event.data.object as Stripe.Checkout.Session;
          await this.paymentRepo.updateStatusBySessionId(
            session.id,
            "failed",
            {},
            transaction
          );
          break;
        }
        case "charge.refunded": {
          const charge = event.data.object as Stripe.Charge;
          if (charge.payment_intent) {
            const payment = await this.paymentRepo.findByPaymentIntentId(
              charge.payment_intent as string,
              transaction
            );
            if (payment) {
              const refunds = charge.refunds?.data || [];
              const latestRefund = refunds[refunds.length - 1];
              
              if (latestRefund) {
                const refundStatus =
                  latestRefund.status === "succeeded" ? "succeeded" : "failed";
                const refundAmount = latestRefund.amount / 100;
                
                await this.paymentRepo.updateRefundInfoByPaymentIntentId(
                  charge.payment_intent as string,
                  latestRefund.id,
                  refundStatus,
                  refundAmount,
                  transaction
                );

                if (refundStatus === "succeeded") {
                  await this.paymentRepo.updateStatusByPaymentIntentId(
                    charge.payment_intent as string,
                    "refunded",
                    {},
                    transaction
                  );
                  await this.orderRepo.updateStatus(
                    payment.orderId,
                    "refunded",
                    transaction
                  );
                }
              }
            }
          }
          break;
        }
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getPaymentByOrderId(
    orderId: number,
    userId: number,
    userType: string
  ): Promise<PaymentResponseDto | null> {
    const payment = await this.paymentRepo.findByOrderId(orderId);
    if (!payment) return null;

    if (userType === "buyer" && payment.buyerId !== userId) {
      throw new UserFriendlyException("Unauthorized", 403);
    }
    if (userType === "vendor" && payment.vendorId !== userId) {
      throw new UserFriendlyException("Unauthorized", 403);
    }
    
    return mapper.map(payment, Payment, PaymentResponseDto);
  }

  async refundPayment(
    orderId: number,
    refundAmount: number | undefined,
    reason: string | undefined,
    requestedBy: { id: number; userType: string }
  ): Promise<PaymentResponseDto> {
    const payment = await this.paymentRepo.findByOrderId(orderId);
    
    if (!payment) {
      throw new UserFriendlyException("Payment not found", 404);
    }
    if (payment.status !== "succeeded") {
      throw new UserFriendlyException("Payment cannot be refunded", 400);
    }
    if (payment.refundStatus === "succeeded") {
      throw new UserFriendlyException("Already fully refunded", 400);
    }
    if (!payment.stripePaymentIntentId) {
      throw new UserFriendlyException(
        "Payment intent ID is missing for this transaction",
        400
      );
    }
    if (
      requestedBy.userType === "vendor" &&
      payment.vendorId !== requestedBy.id
    ) {
      throw new UserFriendlyException("Unauthorized", 403);
    }
    if (
      requestedBy.userType !== "vendor" &&
      requestedBy.userType !== "admin"
    ) {
      throw new UserFriendlyException(
        "Only vendor or admin can refund",
        403
      );
    }

    const refundParams: Stripe.RefundCreateParams = {
      payment_intent: payment.stripePaymentIntentId,
    };

    if (refundAmount) {
      refundParams.amount = Math.round(refundAmount * 100);
    }
    if (reason) {
      refundParams.reason = "requested_by_customer";
    }

    let stripeRefund: Stripe.Refund;
    try {
      stripeRefund = await stripe.refunds.create(refundParams);
    } catch (err: any) {
      throw new UserFriendlyException(`Refund failed: ${err.message}`, 500);
    }

    const transaction = await sequelize.transaction();
    try {
      const refundStatus = stripeRefund.status === "succeeded" ? "succeeded" : "pending";
      
      await this.paymentRepo.updateRefundInfoByPaymentIntentId(
        payment.stripePaymentIntentId,
        stripeRefund.id,
        refundStatus,
        stripeRefund.amount / 100,
        transaction
      );

      if (refundStatus === "succeeded") {
        await this.paymentRepo.updateStatusByPaymentIntentId(
          payment.stripePaymentIntentId,
          "refunded",
          {},
          transaction
        );
        await this.orderRepo.updateStatus(orderId, "refunded", transaction);
      }

      await transaction.commit();

      const updatedPayment = await this.paymentRepo.findByOrderId(orderId);
      return mapper.map(updatedPayment!, Payment, PaymentResponseDto);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}