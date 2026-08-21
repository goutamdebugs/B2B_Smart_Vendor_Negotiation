import express from "express";
const router = express.Router();
// Existing domain routes
import { AuthRoute } from "./auth/AuthRoute";
import { BuyerRoute } from "./buyer/BuyerRoute";
import { VendorRoute } from "./vendor/VendorRoute";
// import { CompanyRoute } from "./company/CompanyRoute";
import { CategoryRoute } from "./category/CategoryRoute";
import { PurchaseRequestRoute } from "./purchaseRequest/PurchaseRequestRoute";
import { QuoteRoute } from "./quote/QuoteRoute";
import { NegotiationRoute } from "./negotiation/NegotiationRoute";
import { NotificationRoute } from "./notification/NotificationRoute";
import { OrderRoute } from "./order/OrderRoute";
import { ReportRoute } from "./report/ReportRoute";

// Payment dependencies (Strict Constructor Dependency Injection)
import { PaymentRepo } from "../repositories/payment/PaymentRepo";
import { OrderRepo } from "../repositories/order/OrderRepo";
import { PaymentService } from "../services/payment/PaymentService";
import { PaymentController } from "../controllers/payment/PaymentController";
import { PaymentRoute } from "../routes/payment/PaymentRoute";
import { WebhookRoute } from "../routes/payment/PaymentWebhook";

// ===== DI Registration : Payment ===== //
const paymentRepo = new PaymentRepo();
const orderRepo = new OrderRepo();
const paymentService = new PaymentService(paymentRepo, orderRepo);
const paymentController = new PaymentController(paymentService);
const paymentRouter = new PaymentRoute(paymentController);
const webhookRouter = new WebhookRoute(paymentService);
router.use("/payments", paymentRouter.router);
router.use("/webhook", webhookRouter.router);


// Mount Routes
router.use("/auth", new AuthRoute().router);
router.use("/buyer", new BuyerRoute().router);
router.use("/vendor", new VendorRoute().router);
// router.use("/companies", new CompanyRoute().router);
router.use("/categories", new CategoryRoute().router);
router.use("/purchase-requests", new PurchaseRequestRoute().router);
router.use("/quotes", new QuoteRoute().router);
router.use("/negotiations", new NegotiationRoute().router);
router.use("/notifications", new NotificationRoute().router);
router.use("/orders", new OrderRoute().router);
router.use("/reports", new ReportRoute().router);

// Mount Payment & Webhook Routes


export default router;