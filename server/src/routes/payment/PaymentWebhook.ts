import express from "express";
import { PaymentService } from "../../services/payment/PaymentService";
import { stripe } from "../../config/stripe";

export const webhookRouter = express.Router();

// Stripe requires raw body for signature verification
webhookRouter.post(
  "/",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    const paymentService = new PaymentService();
    try {
      await paymentService.handleWebhook(event);
      res.json({ received: true });
    } catch (error) {
      console.error("Webhook handler error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
);