import {
  Controller, Post, Get, Body, Route, Tags, Security, Request, Path
} from "tsoa";
import { PurchaseRequestService } from "../../services/purchaseRequest/PurchaseRequestService";
import { CreatePurchaseRequestDto } from "../../dtos/purchaseRequest/CreatePurchaseRequestDto";
import { PurchaseRequestResponseDto } from "../../dtos/purchaseRequest/PurchaseRequestResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";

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
   * Create a new purchase request
   */
  @Post()
  public async create(
    @Request() req: ExpressRequest,
    @Body() body: CreatePurchaseRequestDto
  ): Promise<ResponseDto<PurchaseRequestResponseDto | null>> {
    const buyerId = (req as any).user.id;
    return ResponseDto.ReturnResult(() => this.purchaseRequestService.create(buyerId, body));
  }

  /**
   * Get purchase request by ID
   */
  @Get("{id}")
  public async getById(
    @Path() id: number
  ): Promise<ResponseDto<PurchaseRequestResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.purchaseRequestService.getById(id));
  }

  /**
   * Get all purchase requests for logged-in buyer
   */
  @Get("my")
  public async getMyRequests(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<PurchaseRequestResponseDto[] | null>> {
    const buyerId = (req as any).user.id;
    return ResponseDto.ReturnResult(() => this.purchaseRequestService.getAllForBuyer(buyerId));
  }


  
@Get("open")
public async getAllOpenRequests(): Promise<ResponseDto<PurchaseRequestResponseDto[] | null>> {
  return ResponseDto.ReturnResult(() => this.purchaseRequestService.getAllOpenRequests());
}

}
  
