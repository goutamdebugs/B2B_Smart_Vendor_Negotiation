import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";

// 1. Import all models from ../db/models
import Company from "../db/models/Company";
import Category from "../db/models/Category";
import Vendor from "../db/models/Vendor";
import Buyer from "../db/models/Buyer";
import VendorCategory from "../db/models/VendorCategory";
import PurchaseRequest from "../db/models/PurchaseRequest";
import PurchaseRequestCategory from "../db/models/PurchaseRequestCategory";
import Quote from "../db/models/Quote";
import NegotiationRoom from "../db/models/NegotiationRoom";
import NegotiationMessage from "../db/models/NegotiationMessage";
import Order from "../db/models/Order";
import Notification from "../db/models/Notification";
import Document from "../db/models/Document";
import RefreshToken from "../db/models/RefreshToken";
import AuditLog from "../db/models/AuditLog";
import Payment from "../db/models/Payment";
import VendorSalesReport from "../db/models/VendorSalesReport";

dotenv.config();

const {
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_PORT,
} = process.env;

if (
  !DB_NAME ||
  !DB_USER ||
  !DB_PASSWORD ||
  !DB_HOST ||
  !DB_PORT
) {
  throw new Error(
    "Missing database environment variables"
  );
}

const sequelize = new Sequelize({
  database: DB_NAME,
  username: DB_USER,
  password: DB_PASSWORD,
  host: DB_HOST,
  port: Number(DB_PORT),
  dialect: "postgres",
  logging: false,

  // 2. Order of models (Parents first, then children, then junctions)
  models: [
    // --- Independent / Base Tables ---
    Company,
    Category,
    Vendor,
    AuditLog,

    // --- Tables depending on Base Tables ---
    Buyer,                   // Depends on Company
    VendorCategory,          // Junction: Depends on Vendor & Category
    
    // --- Core Business Flow ---
    PurchaseRequest,         // Depends on Buyer
    PurchaseRequestCategory, // Junction: Depends on PurchaseRequest & Category
    Quote,                   // Depends on PurchaseRequest & Vendor
    Order,    
    Payment,               // Depends on Quote

    // --- Chat / Negotiation ---
    NegotiationRoom,         // Depends on Quote
    NegotiationMessage,      // Depends on NegotiationRoom, Buyer, Vendor

    // --- Utility / System Tables ---
    Notification,            // Depends on Vendor/Buyer
    Document,                // Depends on Vendor/Quote/PurchaseRequest
    RefreshToken,            // Depends on Buyer/Vendor
    VendorSalesReport
  ],
});

export default sequelize;