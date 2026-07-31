import express from "express";
import { PaymentController } from "../../controllers/payment/PaymentController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class PaymentRoute {
  public router: express.Router;

  constructor(private readonly controller: PaymentController) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/create-checkout",
      authenticate,
      asyncHandler(async (req, res) => {
        const result = await this.controller.createCheckoutSession(req, req.body);
        res.json(result);
      })
    );

    this.router.get(
      "/order/:orderId",
      authenticate,
      asyncHandler(async (req, res) => {
        const result = await this.controller.getPaymentForOrder(
          req,
          Number(req.params.orderId)
        );
        res.json(result);
      })
    );

    this.router.post(
      "/order/:orderId/refund",
      authenticate,
      asyncHandler(async (req, res) => {
        const result = await this.controller.refundPayment(
          req,
          Number(req.params.orderId),
          req.body
        );
        res.json(result);
      })
    );
  }
}