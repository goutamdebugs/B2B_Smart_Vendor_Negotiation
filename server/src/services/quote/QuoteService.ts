
import { QuoteRepo } from "../../repositories/quote/QuoteRepo";
import { PurchaseRequestRepo } from "../../repositories/purchaseRequest/PurchaseRequestRepo";
import { NotificationRepo } from "../../repositories/notification/NotificationRepo";
import { AuditLogService } from "../auditLog/AuditLogService";
import { mapper } from "../../mapper";
import { CreateQuoteDto } from "../../dtos/quote/CreateQuoteDto";
import { QuoteResponseDto } from "../../dtos/quote/QuoteResponseDto";
import { SelectQuoteDto } from "../../dtos/quote/SelectQuoteDto";
import Quote, { QuoteStatus } from "../../db/models/Quote";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import sequelize from "../../config/database";
import { eventEmitter, EVENTS } from "../../utils/eventEmitter";
import PurchaseRequest, { PurchaseRequestStatus } from "../../db/models/PurchaseRequest";
import { OrderService } from "../order/OrderService";
import { Transaction } from "sequelize"
export class QuoteService {
  constructor(
    private quoteRepo: QuoteRepo = new QuoteRepo(),
    private purchaseRequestRepo: PurchaseRequestRepo = new PurchaseRequestRepo(),
    private notificationRepo: NotificationRepo = new NotificationRepo(),
    private auditLogService: AuditLogService = new AuditLogService(),
     private orderService: OrderService = new OrderService()
  ) {}

  async createQuote(
    vendorId: number,
    dto: CreateQuoteDto
  ): Promise<QuoteResponseDto> {
    
    const pr = await this.purchaseRequestRepo.findById(dto.purchaseRequestId);
    if (!pr) throw new UserFriendlyException("Purchase Request not found", 404);
    if (pr.status !== PurchaseRequestStatus.OPEN) {
      throw new UserFriendlyException("Purchase Request is not open for quotes", 400);
    }

    const transaction = await sequelize.transaction();
    try {
      const quote = await this.quoteRepo.create(
        {
          purchaseRequestId: dto.purchaseRequestId,
          vendorId,
          price: dto.price,
          deliveryTerms: dto.deliveryTerms,
          remarks: dto.remarks,
          status: QuoteStatus.SUBMITTED,
        },
         transaction 
      );

      // Notify buyer that a new quote has been submitted
      await this.notificationRepo.create(
        {
          recipientType: "buyer",
          recipientId: pr.buyerId,
          purchaseRequestId: pr.id,
          message: `New quote received from vendor #${vendorId}`,
        },
         transaction 
      );

      await this.auditLogService.log({
        entityType: "Quote",
        entityId: quote.id,
        action: "submitted",
        performedByType: "vendor",
        performedById: vendorId,
        changes: dto,
      });

      await transaction.commit();

      // Emit event for real-time
      eventEmitter.emit(EVENTS.QUOTE_SUBMITTED, {
        quoteId: quote.id,
        purchaseRequestId: pr.id,
        buyerId: pr.buyerId,
      });

      const fullQuote = await this.quoteRepo.findByIdWithDetails(quote.id);
      return mapper.map(fullQuote!, Quote, QuoteResponseDto);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getQuotesForPurchaseRequest(
  userId: number,
  purchaseRequestId: number
): Promise<QuoteResponseDto[]> {
  const pr = await this.purchaseRequestRepo.findById(purchaseRequestId);
  if (!pr) throw new UserFriendlyException("Purchase Request not found", 404);
  if (pr.buyerId !== userId) {
    throw new UserFriendlyException(
      "You are not authorized to view quotes for this purchase request",
      403
    );
  }

  const quotes = await this.quoteRepo.findByPurchaseRequestId(purchaseRequestId);
  return mapper.mapArray(quotes, Quote, QuoteResponseDto);
}
  async selectQuote(buyerId: number, dto: SelectQuoteDto): Promise<QuoteResponseDto> {
    const quote = await this.quoteRepo.findByIdWithDetails(dto.quoteId);
    if (!quote) throw new UserFriendlyException("Quote not found", 404);
    if (quote.purchaseRequest.buyerId !== buyerId) {
      throw new UserFriendlyException("You are not the owner of this purchase request", 403);
    }
    if (quote.status !== QuoteStatus.SUBMITTED) {
      throw new UserFriendlyException("Quote cannot be selected", 400);
    }

    const transaction = await sequelize.transaction();
    try {
      await this.quoteRepo.updateStatus(quote.id, QuoteStatus.SELECTED, transaction);
      await this.auditLogService.log({
        entityType: "Quote",
        entityId: quote.id,
        action: "selected",
        performedByType: "buyer",
        performedById: buyerId,
      });

      await transaction.commit();

      // Emit event to create negotiation room
      eventEmitter.emit(EVENTS.QUOTE_SELECTED, {
        quoteId: quote.id,
        buyerId,
        vendorId: quote.vendorId,
      });

      // refresh quote
      const updated = await this.quoteRepo.findByIdWithDetails(quote.id);
      return mapper.map(updated!, Quote, QuoteResponseDto);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

   async approveQuote(buyerId: number, quoteId: number): Promise<QuoteResponseDto> {
    const quote = await this.quoteRepo.findByIdWithDetails(quoteId);
    if (!quote) throw new UserFriendlyException("Quote not found", 404);
    
    if (quote.purchaseRequest.buyerId !== buyerId) {
      throw new UserFriendlyException("Unauthorized", 403);
    }
    
    if (quote.status !== QuoteStatus.SELECTED && quote.status !== QuoteStatus.SUBMITTED) {
      throw new UserFriendlyException("Only active quotes can be approved", 400);
    }
    
    const transaction = await sequelize.transaction();
    try {
    
      await this.quoteRepo.updateStatus(quote.id, QuoteStatus.APPROVED, transaction);

      
      await this.purchaseRequestRepo.updateStatus(
        quote.purchaseRequestId, 
        PurchaseRequestStatus.CLOSED, 
        transaction
      );
      await this.orderService.createOrderFromQuote(quoteId, transaction);

      await this.auditLogService.log({
        entityType: "Quote",
        entityId: quote.id,
        action: "approved",
        performedByType: "buyer",
        performedById: buyerId,
      });

    
      await transaction.commit();

    
      eventEmitter.emit(EVENTS.QUOTE_APPROVED, { quoteId: quote.id });
      
      const updated = await this.quoteRepo.findByIdWithDetails(quote.id);
      return mapper.map(updated!, Quote, QuoteResponseDto);
    } catch (error) {
      await transaction.rollback();
      console.error("Approve Quote Error: ", error); 
      throw error;
    }
  }


  async getQuotesByVendorId(vendorId: number): Promise<QuoteResponseDto[]> {
  
    const quotes = await this.quoteRepo.findByVendorId(vendorId);
    return mapper.mapArray(quotes, Quote, QuoteResponseDto);
  }

  public async getQuoteForSocketAuth(quoteId: number) {
    return await this.quoteRepo.findQuoteForAuth(quoteId);
  }
}