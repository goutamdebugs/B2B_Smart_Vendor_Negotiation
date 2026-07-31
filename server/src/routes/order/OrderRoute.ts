import express from "express";
import { OrderController } from "../../controllers/order/OrderController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class OrderRoute {
  public router: express.Router;

  constructor(private controller: OrderController = new OrderController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupGetMyOrdersRoute();
    this.setupGetOrderRoute();
    // this.setupGenerateOrderRoute();
    
  }
private setupGetMyOrdersRoute(): void {
  this.router.get(
    "/my-orders",
    authenticate,
    asyncHandler(async (req, res) => this.controller.getMyOrders(req))
  );
}
  private setupGetOrderRoute(): void {
    // getOrder expects the orderId from URL
    this.router.get(
      "/:orderId",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getOrder(Number(req.params.orderId))
      )
    );
  }

  // private setupGenerateOrderRoute(): void {
  //   // generateOrder expects the quoteId from URL
  //   this.router.post(
  //     "/generate-from-quote/:quoteId",
  //     authenticate,
  //     asyncHandler(async (req, res, next) =>
  //       this.controller.generateOrder(Number(req.params.quoteId))
  //     )
  //   );
  // }


  
}