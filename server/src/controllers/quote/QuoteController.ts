import {
  Controller, Post, Get, Body, Route, Tags, Security, Request, Path
} from "tsoa";
import { QuoteService } from "../../services/quote/QuoteService";
import { CreateQuoteDto } from "../../dtos/quote/CreateQuoteDto";
import { SelectQuoteDto } from "../../dtos/quote/SelectQuoteDto";
import { QuoteResponseDto } from "../../dtos/quote/QuoteResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";

@Route("quotes")
@Tags("Quote")
@Security("jwt")
export class QuoteController extends Controller {
  constructor(private quoteService: QuoteService = new QuoteService()) {
    super();
  }

  /**
   * Submit a quote (vendor only)
   */
  @Post()
  public async submitQuote(
    @Request() req: ExpressRequest,
    @Body() body: CreateQuoteDto
  ): Promise<ResponseDto<QuoteResponseDto | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "vendor") {
      throw new UserFriendlyException("Only vendors can submit quotes", 403);
    }
    const vendorId = req.user.id;
    return ResponseDto.ReturnResult(() =>
      this.quoteService.createQuote(vendorId, body)
    );
  }

  /**
   * Get all quotes for a purchase request (buyer only)
   */
  @Get("purchase-request/{purchaseRequestId}")
  public async getQuotesForPR(
    @Request() req: ExpressRequest,
    @Path() purchaseRequestId: number
  ): Promise<ResponseDto<QuoteResponseDto[] | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "buyer") {
      throw new UserFriendlyException(
        "Only buyers can view quotes for a purchase request",
        403
      );
    }
    const userId = req.user.id;
    return ResponseDto.ReturnResult(() =>
      this.quoteService.getQuotesForPurchaseRequest(userId, purchaseRequestId)
    );
  }

  /**
   * Select a quote (buyer only)
   */
  @Post("select")
  public async selectQuote(
    @Request() req: ExpressRequest,
    @Body() body: SelectQuoteDto
  ): Promise<ResponseDto<QuoteResponseDto | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "buyer") {
      throw new UserFriendlyException("Only buyers can select quotes", 403);
    }
    const buyerId = req.user.id;
    return ResponseDto.ReturnResult(() =>
      this.quoteService.selectQuote(buyerId, body)
    );
  }

  /**
   * Approve a quote (buyer only)
   */
  @Post("{quoteId}/approve")
  public async approveQuote(
    @Request() req: ExpressRequest,
    @Path() quoteId: number
  ): Promise<ResponseDto<QuoteResponseDto | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "buyer") {
      throw new UserFriendlyException("Only buyers can approve quotes", 403);
    }
    const buyerId = req.user.id;
    return ResponseDto.ReturnResult(() =>
      this.quoteService.approveQuote(buyerId, quoteId)
    );
  }

  /**
   * Get vendor's own quotes (vendor only)
   */
  @Get("my-quotes")
  public async getMyQuotes(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<QuoteResponseDto[] | null>> {
    if (!req.user) {
      throw new UserFriendlyException("Authentication required", 401);
    }
    if (req.user.userType !== "vendor") {
      throw new UserFriendlyException("Only vendors can access their quotes", 403);
    }
    const vendorId = req.user.id;
    return ResponseDto.ReturnResult(() =>
      this.quoteService.getQuotesByVendorId(vendorId)
    );
  }
}