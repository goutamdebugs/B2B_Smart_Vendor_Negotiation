import {
  Controller, Post, Get, Body, Route, Tags, Security, Request, Path
} from "tsoa";
import { PurchaseRequestService } from "../../services/purchaseRequest/PurchaseRequestService";
import { CreatePurchaseRequestDto } from "../../dtos/purchaseRequest/CreatePurchaseRequestDto";
import { PurchaseRequestResponseDto } from "../../dtos/purchaseRequest/PurchaseRequestResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";

@Route("purchase-requests")
@Tags("PurchaseRequest")
@Security("jwt")
export class PurchaseRequestController extends Controller {
  constructor(
    private purchaseRequestService: PurchaseRequestService = new PurchaseRequestService()
  ) {
    super();
  }

  /**
   * Create a new purchase request (buyer only)
   */
  @Post()
  public async create(
    @Request() req: ExpressRequest,
    @Body() body: CreatePurchaseRequestDto
  ): Promise<ResponseDto<PurchaseRequestResponseDto | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "buyer") {
      throw new UserFriendlyException("Only buyers can create purchase requests", 403);
    }
    const buyerId = req.user.id;
    return ResponseDto.ReturnResult(() => this.purchaseRequestService.create(buyerId, body));
  }

  /**
   * Get purchase request by ID
   */
  @Get("{id}")
  public async getById(
    @Request() req: ExpressRequest,
    @Path() id: number
  ): Promise<ResponseDto<PurchaseRequestResponseDto | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    return ResponseDto.ReturnResult(() =>
      this.purchaseRequestService.getById(id, req.user!.id, req.user!.userType!)
    );
  }

  /**
   * Get all purchase requests for logged-in buyer
   */
  @Get("my")
  public async getMyRequests(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<PurchaseRequestResponseDto[] | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "buyer") {
      throw new UserFriendlyException("Only buyers can access their requests", 403);
    }
    const buyerId = req.user.id;
    return ResponseDto.ReturnResult(() => this.purchaseRequestService.getAllForBuyer(buyerId));
  }

  /**
   * Get all open purchase requests (authenticated users)
   */
  @Get("open")
  public async getAllOpenRequests(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<PurchaseRequestResponseDto[] | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    return ResponseDto.ReturnResult(() => this.purchaseRequestService.getAllOpenRequests());
  }
}