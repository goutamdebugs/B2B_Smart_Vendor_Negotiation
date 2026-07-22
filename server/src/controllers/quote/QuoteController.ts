import {
  Controller, Post, Get, Body, Route, Tags, Security, Request, Path
} from "tsoa";
import { QuoteService } from "../../services/quote/QuoteService";
import { CreateQuoteDto } from "../../dtos/quote/CreateQuoteDto";
import { SelectQuoteDto } from "../../dtos/quote/SelectQuoteDto";
import { QuoteResponseDto } from "../../dtos/quote/QuoteResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";

@Route("quotes")
@Tags("Quote")
@Security("jwt")
export class QuoteController extends Controller {
  constructor(private quoteService: QuoteService = new QuoteService()) {
    super();
  }

  /**
   * Submit a quote (vendor)
   */
  @Post()
  public async submitQuote(
    @Request() req: ExpressRequest,
    @Body() body: CreateQuoteDto
  ): Promise<ResponseDto<QuoteResponseDto | null>> {
    const vendorId = (req as any).user.id;
    return ResponseDto.ReturnResult(() => this.quoteService.createQuote(vendorId, body));
  }

  /**
   * Get all quotes for a purchase request
   */
  @Get("purchase-request/{purchaseRequestId}")
  public async getQuotesForPR(
    @Path() purchaseRequestId: number
  ): Promise<ResponseDto<QuoteResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      this.quoteService.getQuotesForPurchaseRequest(purchaseRequestId)
    );
  }

  /**
   * Select a quote (buyer)
   */
  @Post("select")
  public async selectQuote(
    @Request() req: ExpressRequest,
    @Body() body: SelectQuoteDto
  ): Promise<ResponseDto<QuoteResponseDto | null>> {
    const buyerId = (req as any).user.id;
    return ResponseDto.ReturnResult(() => this.quoteService.selectQuote(buyerId, body));
  }

  /**
   * Approve a quote (buyer)
   */
  @Post("{quoteId}/approve")
  public async approveQuote(
    @Request() req: ExpressRequest,
    @Path() quoteId: number
  ): Promise<ResponseDto<QuoteResponseDto | null>> {
    const buyerId = (req as any).user.id;
    return ResponseDto.ReturnResult(() => this.quoteService.approveQuote(buyerId, quoteId));
  }

  @Get("my-quotes")
  public async getMyQuotes(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<QuoteResponseDto[] | null>> {
    const vendorId = (req as any).user.id;
    return ResponseDto.ReturnResult(() => this.quoteService.getQuotesByVendorId(vendorId));
  }
}