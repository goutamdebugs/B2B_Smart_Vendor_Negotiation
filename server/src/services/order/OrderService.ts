// src/services/order/OrderService.ts
import { OrderRepo } from "../../repositories/order/OrderRepo";
import { QuoteRepo } from "../../repositories/quote/QuoteRepo";
import { AuditLogService } from "../auditLog/AuditLogService";
import { mapper } from "../../mapper";
import { OrderResponseDto } from "../../dtos/order/OrderResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { eventEmitter, EVENTS } from "../../utils/eventEmitter";
import { v4 as uuidv4 } from "uuid";
import Order from "../../db/models/Order";
import { Transaction } from "sequelize";
export class OrderService {
  constructor(
    private orderRepo: OrderRepo = new OrderRepo(),
    private quoteRepo: QuoteRepo = new QuoteRepo(),
    private auditLogService: AuditLogService = new AuditLogService()
  ) {}

  // async createOrderFromQuote(quoteId: number, transaction?: Transaction): Promise<OrderResponseDto> {
  //   const quote = await this.quoteRepo.findByIdWithDetails(quoteId);
  //   if (!quote) throw new UserFriendlyException("Quote not found", 404);
  //   // if (quote.status !== "approved") {
  //   //   throw new UserFriendlyException("Quote not approved yet", 400);
  //   // }

  //   // Check order already exists
  //   const existingOrder = await this.orderRepo.findByQuoteId(quoteId);
  //   if (existingOrder) throw new UserFriendlyException("Order already created", 400);

  //   const orderNumber = `ORD-${uuidv4().slice(0, 8).toUpperCase()}`;
  //   const order = await this.orderRepo.create({
  //     quoteId: quote.id,
  //     buyerId: quote.purchaseRequest.buyerId,
  //     vendorId: quote.vendorId,
  //     orderNumber,
  //     totalAmount: quote.price,
  //     status: "pending",
  //   },transaction);

  //   await this.auditLogService.log({
  //     entityType: "Order",
  //     entityId: order.id,
  //     action: "created",
  //     performedByType: "system",
  //   });

  //   eventEmitter.emit(EVENTS.ORDER_CREATED, { orderId: order.id });

  //   const fullOrder = await this.orderRepo.findByIdWithDetails(order.id);
  //   return mapper.map(fullOrder!, Order, OrderResponseDto);
  // }

  async createOrderFromQuote(quoteId: number, transaction?: Transaction): Promise<OrderResponseDto> {
    const quote = await this.quoteRepo.findByIdWithDetails(quoteId);
    if (!quote) throw new UserFriendlyException("Quote not found", 404);

    // Check order already exists
    const existingOrder = await this.orderRepo.findByQuoteId(quoteId);
    if (existingOrder) throw new UserFriendlyException("Order already created", 400);

    const orderNumber = `ORD-${uuidv4().slice(0, 8).toUpperCase()}`;
    
    
    const order = await this.orderRepo.create({
      quoteId: quote.id,
      buyerId: quote.purchaseRequest.buyerId,
      vendorId: quote.vendorId,
      orderNumber,
      totalAmount: quote.price,
      status: "pending",
    }, transaction);

    await this.auditLogService.log({
      entityType: "Order",
      entityId: order.id,
      action: "created",
      performedByType: "system",
    });

    eventEmitter.emit(EVENTS.ORDER_CREATED, { orderId: order.id });

    
    const fullOrder = await this.orderRepo.findByIdWithDetails(order.id, transaction); 
    
    if (!fullOrder) {
      throw new UserFriendlyException("Failed to fetch newly created order", 500);
    }

    return mapper.map(fullOrder, Order, OrderResponseDto);
  }


  async getOrderById(orderId: number): Promise<OrderResponseDto> {
    const order = await this.orderRepo.findByIdWithDetails(orderId);
    if (!order) throw new UserFriendlyException("Order not found", 404);
    return mapper.map(order, Order, OrderResponseDto);
  }

 async findMyOrders(buyerId: number): Promise<OrderResponseDto[]> {
  const orders = await this.orderRepo.findByBuyerId(buyerId);
  return mapper.mapArray(orders, Order, OrderResponseDto);
}
  
}