import {
  Controller,
  Post,
  Get,
  Body,
  Route,
  Tags,
  Security,
  Request,
  Path,
} from "tsoa";
import { PaymentService } from "../../services/payment/PaymentService";
import { CreatePaymentIntentDto } from "../../dtos/payment/CreatePaymentIntentDto";
import { RefundPaymentDto } from "../../dtos/payment/RefundPaymentDto";
import { PaymentResponseDto } from "../../dtos/payment/PaymentResponseDto";
import { Request as ExpressRequest } from "express";

// Local interface fulfilling the global Express.Request user augmentation
interface AuthenticatedRequest extends ExpressRequest {
  user: {
    id: number;
    email: string;
    name?: string;
    userType: string;
  };
}

@Route("payments")
@Tags("Payment")
@Security("jwt")
export class PaymentController extends Controller {
  constructor(private readonly paymentService: PaymentService) {
    super();
  }

  @Post("create-checkout")
  public async createCheckoutSession(
    @Request() req: ExpressRequest,
    @Body() body: CreatePaymentIntentDto
  ): Promise<PaymentResponseDto> {
    const authReq = req as AuthenticatedRequest;
    const buyerId = authReq.user.id;
    
    return this.paymentService.createPaymentIntent(buyerId, body);
  }

  @Get("order/{orderId}")
  public async getPaymentForOrder(
    @Request() req: ExpressRequest,
    @Path() orderId: number
  ): Promise<PaymentResponseDto | null> {
    const authReq = req as AuthenticatedRequest;
    
    return this.paymentService.getPaymentByOrderId(
      orderId,
      authReq.user.id,
      authReq.user.userType
    );
  }

  @Post("order/{orderId}/refund")
  public async refundPayment(
    @Request() req: ExpressRequest,
    @Path() orderId: number,
    @Body() body: RefundPaymentDto
  ): Promise<PaymentResponseDto> {
    const authReq = req as AuthenticatedRequest;
    
    return this.paymentService.refundPayment(
      orderId,
      body.amount,
      body.reason,
      { id: authReq.user.id, userType: authReq.user.userType }
    );
  }
}