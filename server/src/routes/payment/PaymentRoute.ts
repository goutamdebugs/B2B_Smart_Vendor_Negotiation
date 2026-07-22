import express from "express";
import { PaymentController } from "../../controllers/payment/PaymentController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class PaymentRoute {
  public router: express.Router;

  constructor(private controller: PaymentController = new PaymentController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/create-checkout",
      authenticate,
      asyncHandler(async (req, res) =>
        this.controller.createCheckoutSession(req, req.body)
      )
    );

    this.router.get(
      "/order/:orderId",
      authenticate,
      asyncHandler(async (req, res) =>
        this.controller.getPaymentForOrder(req, Number(req.params.orderId))
      )
    );
  }
}