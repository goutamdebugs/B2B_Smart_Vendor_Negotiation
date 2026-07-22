import {
  Controller, Post, Get, Body, Route, Tags, Security, Request, Path
} from "tsoa";
import { PaymentService } from "../../services/payment/PaymentService";
import { CreatePaymentIntentDto } from "../../dtos/payment/CreatePaymentIntentDto";
import { PaymentResponseDto } from "../../dtos/payment/PaymentResponseDto";
import { Request as ExpressRequest } from "express";

@Route("payments")
@Tags("Payment")
@Security("jwt")
export class PaymentController extends Controller {
  constructor(private paymentService: PaymentService = new PaymentService()) {
    super();
  }

  @Post("create-checkout")
  public async createCheckoutSession(
    @Request() req: ExpressRequest,
    @Body() body: CreatePaymentIntentDto
  ): Promise<PaymentResponseDto> {
    const buyerId = (req as any).user.id;
    return this.paymentService.createPaymentIntent(buyerId, body);
  }

  
  @Get("order/{orderId}")
  public async getPaymentForOrder(
    @Request() req: ExpressRequest,
    @Path() orderId: number
  ): Promise<PaymentResponseDto | null> {
    const user = (req as any).user;
    return this.paymentService.getPaymentByOrderId(orderId, user.id, user.userType);
  }
}