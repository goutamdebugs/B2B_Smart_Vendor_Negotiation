import {
  Controller, Get, Route, Tags, Security, Request
} from "tsoa";
import { BuyerService } from "../../services/buyer/BuyerService";
import { BuyerResponseDto } from "../../dtos/buyer/BuyerResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";

@Route("buyer")
@Tags("Buyer")
@Security("jwt")
export class BuyerController extends Controller {
  constructor(private buyerService: BuyerService = new BuyerService()) {
    super();
  }

  /**
   * Get buyer profile
   */
  @Get("profile")
  public async getProfile(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<BuyerResponseDto | null>> {
    const buyerId = (req as any).user.id; // assuming JWT middleware sets user
    return ResponseDto.ReturnResult(() => this.buyerService.getProfile(buyerId));
  }
}