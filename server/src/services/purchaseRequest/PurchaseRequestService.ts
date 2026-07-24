// src/services/purchaseRequest/PurchaseRequestService.ts
import { PurchaseRequestRepo } from "../../repositories/purchaseRequest/PurchaseRequestRepo";
import { CategoryRepo } from "../../repositories/category/CategoryRepo";
import { VendorRepo } from "../../repositories/vendor/VendorRepo";
import { NotificationRepo } from "../../repositories/notification/NotificationRepo";
import { AuditLogService } from "../auditLog/AuditLogService";
import { mapper } from "../../mapper";
import { CreatePurchaseRequestDto } from "../../dtos/purchaseRequest/CreatePurchaseRequestDto";
import { PurchaseRequestResponseDto } from "../../dtos/purchaseRequest/PurchaseRequestResponseDto";
import PurchaseRequest, { PurchaseRequestStatus } from "../../db/models/PurchaseRequest";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import sequelize from "../../config/database";
import { eventEmitter, EVENTS } from "../../utils/eventEmitter";

export class PurchaseRequestService {
  constructor(
    private purchaseRequestRepo: PurchaseRequestRepo = new PurchaseRequestRepo(),
    private categoryRepo: CategoryRepo = new CategoryRepo(),
    private vendorRepo: VendorRepo = new VendorRepo(),
    private notificationRepo: NotificationRepo = new NotificationRepo(),
    private auditLogService: AuditLogService = new AuditLogService()
  ) {}

async create(
  buyerId: number,
  dto: CreatePurchaseRequestDto
): Promise<PurchaseRequestResponseDto> {
  // Validate categories exist
  const categories = await this.categoryRepo.findByIds(dto.categoryIds);
  if (categories.length !== dto.categoryIds.length) {
    throw new UserFriendlyException("One or more categories invalid", 400);
  }

  const transaction = await sequelize.transaction();
  try {
    // Create PurchaseRequest with categories using transaction
    const purchaseRequest = await this.purchaseRequestRepo.createWithCategories(
      {
        buyerId,
        title: dto.title,
        description: dto.description,
        quantity: dto.quantity,
        unit: dto.unit,
        requiredByDate: dto.requiredByDate,
        status: PurchaseRequestStatus.OPEN,
      },
      dto.categoryIds,
      transaction
    );

    // Find vendors matching those categories
    const vendors = await this.vendorRepo.findVendorsByCategoryIds(dto.categoryIds);

    // Create notifications for vendors
    const notifications = vendors.map((vendor) => ({
      recipientType: "vendor",
      recipientId: vendor.id,
      purchaseRequestId: purchaseRequest.id,
      message: `New purchase request: ${dto.title}`,
    }));
    if (notifications.length > 0) {
      await this.notificationRepo.createMany(notifications, { transaction });
    }

    // Audit log
    await this.auditLogService.log({
      entityType: "PurchaseRequest",
      entityId: purchaseRequest.id,
      action: "created",
      performedByType: "buyer",
      performedById: buyerId,
      changes: dto,
    });

    
    await transaction.commit();

    // Emit socket event (vendors can be notified in real-time)
    eventEmitter.emit(EVENTS.PURCHASE_REQUEST_CREATED, {
      purchaseRequestId: purchaseRequest.id,
      vendorIds: vendors.map((v) => v.id),
    });

    // Return mapped DTO
    const fullPR = await this.purchaseRequestRepo.findByIdWithDetails(purchaseRequest.id);
    return mapper.map(fullPR!, PurchaseRequest, PurchaseRequestResponseDto);
  } catch (error) {
    
    if (transaction && !(transaction as any).finished) {
      await transaction.rollback();
    }
    throw error;
  }
}

    async getById(
    id: number,
    userId: number,
    userType: string
  ): Promise<PurchaseRequestResponseDto> {
    const pr = await this.purchaseRequestRepo.findByIdWithDetails(id);
    if (!pr) throw new UserFriendlyException("Purchase Request not found", 404);

    if (userType === "buyer" && pr.buyerId !== userId) {
      throw new UserFriendlyException("You are not authorized to view this request", 403);
    }

    return mapper.map(pr, PurchaseRequest, PurchaseRequestResponseDto);
  }

  async getAllForBuyer(buyerId: number): Promise<PurchaseRequestResponseDto[]> {
    const prs = await this.purchaseRequestRepo.findAllForBuyer(buyerId);
    return mapper.mapArray(prs, PurchaseRequest, PurchaseRequestResponseDto);
  }

  public async getAllOpenRequests(): Promise<PurchaseRequestResponseDto[]> {
    const requests = await this.purchaseRequestRepo.findAllOpen();
    return mapper.mapArray(requests, PurchaseRequest, PurchaseRequestResponseDto);
  }

}