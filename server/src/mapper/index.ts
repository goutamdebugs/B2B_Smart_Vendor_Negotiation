import { createMapper, createMap, forMember, mapFrom } from "@automapper/core";
import { sequelize } from "@automapper/sequelize";

// Import all Models
import Buyer from "../db/models/Buyer";
import Vendor from "../db/models/Vendor";
import Category from "../db/models/Category";
import PurchaseRequest from "../db/models/PurchaseRequest";
import Quote from "../db/models/Quote";
import NegotiationRoom from "../db/models/NegotiationRoom";
import NegotiationMessage from "../db/models/NegotiationMessage";
import Order from "../db/models/Order";
import Notification from "../db/models/Notification";
// import Document from "../db/models/Document";
import Company from "../db/models/Company";

// Import all DTOs centrally
import { BuyerResponseDto } from "../dtos/buyer/BuyerResponseDto";
import { VendorResponseDto } from "../dtos/vendor/VendorResponseDto";
import { CategoryResponseDto } from "../dtos/category/CategoryResponseDto";
import { PurchaseRequestResponseDto } from "../dtos/purchaseRequest/PurchaseRequestResponseDto";
import { CreatePurchaseRequestDto } from "../dtos/purchaseRequest/CreatePurchaseRequestDto";
import { QuoteResponseDto } from "../dtos/quote/QuoteResponseDto";
import { CreateQuoteDto } from "../dtos/quote/CreateQuoteDto";
import { NegotiationRoomResponseDto } from "../dtos/negotiation/NegotiationRoomResponseDto";
import { MessageResponseDto } from "../dtos/negotiation/MessageResponseDto";
import { OrderResponseDto } from "../dtos/order/OrderResponseDto";
import { NotificationResponseDto } from "../dtos/notification/NotificationResponseDto";
// import { DocumentResponseDto } from "../dtos/document/DocumentResponseDto";
import { CompanyResponseDto } from "../dtos/company/CompanyResponseDto";
// import { UpdateVendorCategoriesDto } from "../dtos/vendor/UpdateVendorCategoriesDto";
import Payment from "../db/models/Payment";
import { PaymentResponseDto } from "../dtos/payment/PaymentResponseDto";
import VendorSalesReport from "../db/models/VendorSalesReport";
import { VendorSalesReportDto } from "../dtos";

// Initialize Mapper
export const mapper = createMapper({
  strategyInitializer: sequelize(),
});

// --- Simple Mappings ---
createMap(mapper, Buyer, BuyerResponseDto);
createMap(mapper, Category, CategoryResponseDto);
createMap(mapper, NegotiationMessage, MessageResponseDto);
createMap(mapper, Notification, NotificationResponseDto);
// createMap(mapper, Document, DocumentResponseDto);
createMap(mapper, Company, CompanyResponseDto);

// --- Complex Mappings (with nested relations) ---

// Purchase Request Mappings
createMap(
  mapper,
  PurchaseRequest,
  PurchaseRequestResponseDto,
  forMember(
    (dest) => dest.categories,
    mapFrom((src) => mapper.mapArray(src.categories || [], Category, CategoryResponseDto))
  ),
  forMember(
    (dest) => dest.buyer,
    mapFrom((src) => (src.buyer ? mapper.map(src.buyer, Buyer, BuyerResponseDto) : undefined))
  )
);
createMap(mapper, CreatePurchaseRequestDto, PurchaseRequest);

// Quote Mappings
createMap(
  mapper,
  Quote,
  QuoteResponseDto,
  forMember(
    (dest) => dest.vendor,
    mapFrom((src) => (src.vendor ? mapper.map(src.vendor, Vendor, VendorResponseDto) : undefined))
  ),
  forMember(
    (dest) => dest.purchaseRequest,
    mapFrom((src) =>
      src.purchaseRequest
        ? mapper.map(src.purchaseRequest, PurchaseRequest, PurchaseRequestResponseDto)
        : undefined
    )
  )
);
createMap(mapper, CreateQuoteDto, Quote);

// Negotiation Room Mappings
createMap(
  mapper,
  NegotiationRoom,
  NegotiationRoomResponseDto,
  forMember(
    (dest) => dest.quote,
    mapFrom((src) => (src.quote ? mapper.map(src.quote, Quote, QuoteResponseDto) : undefined))
  ),
  forMember(
    (dest) => dest.buyer,
    mapFrom((src) => (src.buyer ? mapper.map(src.buyer, Buyer, BuyerResponseDto) : undefined))
  ),
  forMember(
    (dest) => dest.vendor,
    mapFrom((src) => (src.vendor ? mapper.map(src.vendor, Vendor, VendorResponseDto) : undefined))
  )
);

// Order Mappings
createMap(
  mapper,
  Order,
  OrderResponseDto,
  forMember(
    (dest) => dest.quote,
    mapFrom((src) => (src.quote ? mapper.map(src.quote, Quote, QuoteResponseDto) : undefined))
  )
);

createMap(
  mapper,
  Vendor,
  VendorResponseDto,
  forMember(
    (dest) => dest.categories,
    mapFrom((src) => 
      src.categories 
        ? mapper.mapArray(src.categories, Category, CategoryResponseDto)
        : []
    )
  )
);

// Payment Mappings
createMap(
  mapper,
  Payment,
  PaymentResponseDto,
  forMember(
    (dest) => dest.checkoutUrl,
    mapFrom((src) => (src as any).checkoutUrl || undefined)
  ),
  forMember(
    (dest) => dest.createdAt,
    mapFrom((src) => src.createdAt?.toISOString())
  ),
  forMember(
    (dest) => dest.updatedAt,
    mapFrom((src) => src.updatedAt?.toISOString())
  )
);

// Vendor Sales Report Mappings
createMap(
  mapper,
  VendorSalesReport,
  VendorSalesReportDto,
  // vendorEmail and vendorName come from the associated Vendor
  forMember(
    (dest) => dest.vendorEmail,
    mapFrom((src) => src.vendor?.email || '')
  ),
  forMember(
    (dest) => dest.vendorName,
    mapFrom((src) => src.vendor?.contactPerson || src.vendor?.companyName || '')
  )
);