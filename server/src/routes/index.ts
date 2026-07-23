import express from "express";
import { AuthRoute } from "./auth/AuthRoute";
import { BuyerRoute } from "./buyer/BuyerRoute";
import { VendorRoute } from "./vendor/VendorRoute";
import { CompanyRoute } from "./company/CompanyRoute";
import { CategoryRoute } from "./category/CategoryRoute";
import { PurchaseRequestRoute } from "./purchaseRequest/PurchaseRequestRoute";
import { QuoteRoute } from "./quote/QuoteRoute";
import { NegotiationRoute } from "./negotiation/NegotiationRoute";
import { NotificationRoute } from "./notification/NotificationRoute";
import { OrderRoute } from "./order/OrderRoute";
import { ReportRoute } from "./report/ReportRoute";
// import { DocumentRoute } from "./document/DocumentRoute";
// import { AuditRoute } from "./audit/AuditRoute";

import { PaymentRoute } from "./payment/PaymentRoute";


const router = express.Router();

router.use("/auth", new AuthRoute().router);
router.use("/buyer", new BuyerRoute().router);
router.use("/vendor", new VendorRoute().router);
router.use("/companies", new CompanyRoute().router);
router.use("/categories", new CategoryRoute().router);
router.use("/purchase-requests", new PurchaseRequestRoute().router);
router.use("/quotes", new QuoteRoute().router);
router.use("/negotiations", new NegotiationRoute().router);
router.use("/notifications", new NotificationRoute().router);
router.use("/orders", new OrderRoute().router);
router.use("/reports",new ReportRoute().router)
// router.use("/documents", new DocumentRoute().router);
// router.use("/audit-logs", new AuditRoute().router);
router.use("/payments", new PaymentRoute().router)
export default router;