import express from "express";
import Stripe from "stripe";
import { PaymentService } from "../../services/payment/PaymentService";
import { stripe } from "../../config/stripe";

export class WebhookRoute {
  public router: express.Router;

  constructor(private readonly paymentService: PaymentService) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/",
      express.raw({ type: "application/json" }),
      async (req: express.Request, res: express.Response) => {
        const sig = req.headers["stripe-signature"] as string;
        const secret = process.env.STRIPE_WEBHOOK_SECRET;

        if (!secret) {
          console.error("Critical Error: STRIPE_WEBHOOK_SECRET is not set.");
          return res.status(500).send("Webhook configuration error.");
        }

        let event: Stripe.Event;

        try {
          event = stripe.webhooks.constructEvent(req.body, sig, secret);
        } catch (err: unknown) {
          const errorMessage = err instanceof Error ? err.message : "Unknown verification error";
          console.error("Webhook signature verification failed:", errorMessage);
          return res.status(400).send(`Webhook Error: ${errorMessage}`);
        }

        try {
          await this.paymentService.handleWebhook(event);
          res.json({ received: true });
        } catch (error) {
          console.error("Webhook handler error:", error);
          res.status(500).json({ error: "Internal Server Error" });
        }
      }
    );
  }
}