import {
  Controller, Get, Post, Route, Tags, Security, Path
} from "tsoa";
import { OrderService } from "../../services/order/OrderService";
import { OrderResponseDto } from "../../dtos/order/OrderResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";

@Route("orders")
@Tags("Order")
@Security("jwt")
export class OrderController extends Controller {
  constructor(private orderService: OrderService = new OrderService()) {
    super();
  }

  /**
   * Get order by ID
   */
  @Get("{orderId}")
  public async getOrder(
    @Path() orderId: number
  ): Promise<ResponseDto<OrderResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.orderService.getOrderById(orderId));
  }

  /**
   * Generate order from approved quote (could be triggered automatically but we expose API)
   */
  // @Post("generate-from-quote/{quoteId}")
  // public async generateOrder(
  //   @Path() quoteId: number
  // ): Promise<ResponseDto<OrderResponseDto | null>> {
  //   return ResponseDto.ReturnResult(() => this.orderService.createOrderFromQuote(quoteId));
  // }
}