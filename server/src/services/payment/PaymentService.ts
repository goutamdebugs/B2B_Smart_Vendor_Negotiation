import { PaymentRepo } from "../../repositories/payment/PaymentRepo";
import { OrderRepo } from "../../repositories/order/OrderRepo";
import { AuditLogService } from "../auditLog/AuditLogService";
import { mapper } from "../../mapper";
import { stripe } from "../../config/stripe";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { PaymentResponseDto } from "../../dtos/payment/PaymentResponseDto";
import { CreatePaymentIntentDto } from "../../dtos/payment/CreatePaymentIntentDto";
import sequelize from "../../config/database";
import { Transaction } from "sequelize";
import Stripe from "stripe";
import Payment from "../../db/models/Payment";

export class PaymentService {
  constructor(
    private paymentRepo: PaymentRepo = new PaymentRepo(),
    private orderRepo: OrderRepo = new OrderRepo(),
    private auditLogService: AuditLogService = new AuditLogService()
  ) {}

  
  async createPaymentIntent(
    buyerId: number,
    dto: CreatePaymentIntentDto
  ): Promise<PaymentResponseDto> {
    const order = await this.orderRepo.findByIdWithDetails(dto.orderId);
    
    if (!order) throw new UserFriendlyException("Order not found", 404);
    if (order.buyerId !== buyerId) {
      throw new UserFriendlyException("Unauthorized for this order", 403);
    }
    if (order.status === "paid" || order.status === "completed") {
      throw new UserFriendlyException("Order already paid", 400);
    }

    const existing = await this.paymentRepo.findByOrderId(order.id);
    if (existing && ["pending", "processing", "succeeded"].includes(existing.status)) {
      if (existing.status === "pending" || existing.status === "processing") {
        if (existing.stripeSessionId) {
          const session = await stripe.checkout.sessions.retrieve(existing.stripeSessionId);
          if (session.url) {
            const responseDto = mapper.map(existing, Payment, PaymentResponseDto);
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
      const payment = await this.paymentRepo.create(
        {
          orderId: order.id,
          buyerId: buyerId,
          vendorId: order.vendorId,
          amount: order.totalAmount,
          currency: "usd",
          status: "pending",
          stripeSessionId: session.id, // Storing Checkout Session ID
          stripePaymentIntentId: "",
        },
        transaction
      );

      await this.auditLogService.log({
        entityType: "Payment",
        entityId: payment.id,
        action: "created",
        performedByType: "buyer",
        performedById: buyerId,
        changes: { orderId: order.id, amount: order.totalAmount },
      });

      await transaction.commit();

      const response = mapper.map(payment, Payment, PaymentResponseDto);
      response.checkoutUrl = session.url ?? undefined;
      return response;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Handles Stripe webhook events for Checkout Sessions.
   */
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
                receiptUrl: "", 
              },
              transaction
            );
            
            const payment = await this.paymentRepo.findBySessionId(session.id);
            if (payment) {
              await this.orderRepo.updateStatus(payment.orderId, "paid", transaction);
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
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getPaymentByOrderId(orderId: number, userId: number, userType: string): Promise<PaymentResponseDto | null> {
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
}