# Smart Vendor Negotiation Platform (B2B Procurement & Negotiation System)

An enterprise-grade B2B procurement, quoting, real-time negotiation, order fulfillment, Stripe payment processing, and vendor analytics platform built with **Node.js**, **TypeScript**, **Express**, **PostgreSQL (Sequelize)**, **Socket.IO**, **Stripe**, **PDFKit**, and **React (Vite + Tailwind CSS)**.

---

## 1. Executive Summary

The **Smart Vendor Negotiation Platform** streamlines the end-to-end B2B procurement lifecycle between **Buyers** and **Vendors**:

1. **Discovery & Sourcing:** Buyers publish category-tagged **Purchase Requests (PRs)**; matching vendors are automatically identified via category subscriptions and notified in real time via Socket.IO and persisted notifications.
2. **Competitive Quoting & Smart Negotiation:** Vendors submit structured **Quotes** (pricing, delivery terms, remarks). Buyers compare proposals, shortlist a candidate quote, and enter a dedicated **1-on-1 real-time Negotiation Room** powered by Socket.IO.
3. **Transactional Order Conversion:** Approving a negotiated quote atomically closes the Purchase Request, transitions the Quote to `approved`, and generates a unique **Order** inside a database transaction.
4. **Secure Payments & Refunds:** Integrated **Stripe Checkout** sessions and signature-verified **Stripe Webhooks** manage payment capture, expiration, and vendor/admin-initiated refunds with transactional state synchronization.
5. **Automated Vendor Analytics & PDF Reporting:** Sales performance across `paid` and `completed` orders is aggregated into monthly **Vendor Sales Reports** with category breakdowns, month-over-month growth metrics, on-demand **PDFKit** exports, and scheduled email delivery via **Nodemailer** and **node-cron**.

---

## 2. Business Requirements & Core Workflows

### 2.1 User Roles & Authentication

- **Roles (`userType`):**
  - **`buyer`**: Registers and logs in independently (`buyers` table). Can create Purchase Requests, inspect quotes on owned PRs, select/approve quotes, negotiate in rooms, view owned orders, and initiate Stripe checkout payments.
  - **`vendor`**: Registers and logs in independently (`vendors` table). Can manage subscribed product/service categories (`vendor_categories`), browse open Purchase Requests, submit quotes, negotiate in rooms, view their own quotes, issue refunds on their own orders, and access/download sales analytics reports.
  - **`admin`**: System-level role checked by `ReportController.generateAllReports` (bulk report generation for all active vendors) and `PaymentService.refundPayment` (administrative refunds).
- **Authentication & Token Lifecycle (`AuthService`, `utils/jwt.ts`, `middlewares/authenticate.ts`):**
  - Passwords are hashed using **`bcrypt`** (10 salt rounds).
  - Login issues a signed **JWT Access Token** (`id`, `email`, `userType`) and a UUID **Refresh Token** persisted in `refresh_tokens` with a **7-day expiration**.
  - Protected REST endpoints use the `authenticate` middleware (`Authorization: Bearer <token>`), attaching `{ id, email, userType }` to `req.user`.
  - Socket.IO connections validate the same JWT access token via `socket.handshake.auth.token` or the `Authorization` header.
  - `POST /api/auth/refresh` performs **refresh token rotation** (revokes the consumed refresh token and issues a new access + refresh token pair).
  - `POST /api/auth/logout` revokes the supplied refresh token in PostgreSQL.
- **Frontend Route Protection (`client/`):**
  - `AuthContext` restores sessions on load via `localStorage` (`accessToken`, `userRole`) and fetches `/buyer/profile` or `/vendor/profile`.
  - `ProtectedRoute` enforces role-specific access for `/buyer/*` and `/vendor/*` routes.

---

### 2.2 Purchase Request (PR) & Vendor Quote Lifecycle

#### A. Purchase Request Creation & Vendor Matching (`PurchaseRequestService`)
1. A **buyer** submits `POST /api/purchase-requests` with `title`, `description`, `quantity`, `unit`, `requiredByDate`, and `categoryIds`.
2. Inside a Sequelize transaction:
   - Validates that all `categoryIds` exist in `categories`.
   - Creates the `PurchaseRequest` with `status: "open"` (`PurchaseRequestStatus.OPEN`) and associates `PurchaseRequestCategory` join records.
   - Queries `Vendor` records subscribed to any of the PR's categories (`VendorCategory`).
   - Bulk-inserts `Notification` rows (`recipientType: "vendor"`) for every matched vendor.
3. After commit, emits `EVENTS.PURCHASE_REQUEST_CREATED`, which `socketManager.ts` bridges to each matched vendor's personal room (`vendor:<vendorId>`) as a `newNotification` event.

#### B. Quote Submission & Comparison (`QuoteService`)
1. Vendors inspect open PRs via `GET /api/purchase-requests/open` and submit a quote via `POST /api/quotes` (`purchaseRequestId`, `price`, `deliveryTerms`, `remarks`).
2. `QuoteService.createQuote` verifies the PR exists and has `status === "open"`, then inside a transaction:
   - Creates the `Quote` with `status: "submitted"` (`QuoteStatus.SUBMITTED`).
   - Creates a `Notification` for the owning buyer.
   - Records an `AuditLog` (`entityType: "Quote"`, `action: "submitted"`, `performedByType: "vendor"`).
3. Emits `EVENTS.QUOTE_SUBMITTED` post-commit.
4. The owning buyer compares all quotes for their PR via `GET /api/quotes/purchase-request/:purchaseRequestId` (ownership enforced).

#### C. Smart Negotiation Workflow (`QuoteService`, `NegotiationService`, `socketManager.ts`)
1. **Quote Selection:** The buyer shortlists a `submitted` quote via `POST /api/quotes/select` (`{ quoteId }`). `QuoteService.selectQuote` transitions the quote to `selected` (`QuoteStatus.SELECTED`), writes an `AuditLog`, and emits `EVENTS.QUOTE_SELECTED`, notifying both `vendor:<vendorId>` and `buyer:<buyerId>` via Socket.IO.
2. **Negotiation Room Initialization:** `GET /api/negotiations/room/quote/:quoteId` fetches or creates a 1-on-1 `NegotiationRoom` (`unique` on `quoteId`, `status: "active"`).
3. **Real-Time Messaging:**
   - Clients emit `joinNegotiationRoom` (`{ quoteId }`) to subscribe to room `negotiation:quote:<quoteId>`.
   - Messages sent via `POST /api/negotiations/messages` (`{ negotiationRoomId, message }`) are verified against `RoomStatus.ACTIVE`, saved to `negotiation_messages` with `senderType` (`"buyer"` or `"vendor"`), and emitted via `EVENTS.NEGOTIATION_MESSAGE_SENT` so Socket.IO broadcasts `newMessage` to all participants in `negotiation:quote:<quoteId>`.
4. **Closing a Room:** `POST /api/negotiations/rooms/:roomId/close` marks the room `closed` (`RoomStatus.CLOSED`) and emits `EVENTS.NEGOTIATION_ROOM_CLOSED`.

---

### 2.3 Order Management (`QuoteService.approveQuote` & `OrderService`)

Orders are created **atomically** when a buyer approves a quote (`POST /api/quotes/:quoteId/approve`):

1. `QuoteService.approveQuote` validates that the quote exists, belongs to the authenticated buyer's PR, and is in `submitted` or `selected` status.
2. Inside a single **Sequelize transaction**:
   - Updates `Quote.status` to `approved` (`QuoteStatus.APPROVED`).
   - Updates `PurchaseRequest.status` to `closed` (`PurchaseRequestStatus.CLOSED`).
   - Calls `OrderService.createOrderFromQuote(quoteId, transaction)`:
     - Guards against duplicate order creation (`orders.quoteId` is also enforced `unique: true` at the DB level).
     - Generates a unique order identifier formatted as `ORD-<8-char uppercase UUID prefix>`.
     - Inserts an `Order` (`totalAmount: quote.price`, `status: "pending"`).
     - Logs a system `AuditLog` (`entityType: "Order"`, `action: "created"`, `performedByType: "system"`).
     - Emits `EVENTS.ORDER_CREATED`.
   - Logs a buyer `AuditLog` for the quote approval.
3. Commits the transaction and emits `EVENTS.QUOTE_APPROVED`. Any failure rolls back all database mutations cleanly.
4. Buyers retrieve their orders via `GET /api/orders/my-orders` or fetch a specific order via `GET /api/orders/:orderId`.

---

### 2.4 Payment Processing (`PaymentService`, `PaymentController`, `PaymentWebhook`)

1. **Checkout Session Creation (`POST /api/payments/create-checkout`):**
   - Verifies the order exists, belongs to the requesting `buyer`, and is not already `paid` or `completed`.
   - Checks for an existing `Payment` record:
     - If `succeeded`, rejects with `400 Payment already completed`.
     - If `pending` or `processing` with a `stripeSessionId`, retrieves the active Stripe Checkout Session and returns its `checkoutUrl` (idempotent behavior).
   - Otherwise, creates a Stripe Checkout Session (`payment_method_types: ["card"]`, `mode: "payment"`, `currency: "usd"`, `unit_amount` in cents, metadata `{ orderId, buyerId, vendorId }`, `success_url` / `cancel_url` using `FRONTEND_URL`) and persists a `Payment` row (`status: "pending"`) inside a transaction.
2. **Stripe Webhook Processing (`POST /api/webhook`):**
   - `server/src/index.ts` skips `express.json()` on `/webhook` routes so `WebhookRoute` receives the raw `Buffer` (`express.raw({ type: "application/json" })`) required for `stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET)`.
   - Handles events inside a Sequelize transaction:
     - `checkout.session.completed` (when `payment_status === "paid"`): Updates `Payment` (`status: "succeeded"`, `stripePaymentIntentId`) and updates `Order.status` to `"paid"`.
     - `checkout.session.expired`: Updates `Payment.status` to `"failed"`.
     - `charge.refunded`: Records `refundId`, `refundStatus`, and `refundAmount`; if `succeeded`, updates `Payment.status` and `Order.status` to `"refunded"`.
3. **Payment Status & Refunds:**
   - `GET /api/payments/order/:orderId` returns payment details (authorized for the owning buyer or vendor).
   - `POST /api/payments/order/:orderId/refund` allows the owning `vendor` or an `admin` to trigger a full or partial Stripe refund (`stripe.refunds.create`).

---

### 2.5 Vendor Sales Analytics & Reporting (`ReportService`, `EmailService`, `MonthlyReportJob`)

1. **Metrics & Aggregation (`ReportService`):**
   - Queries `Order` records where `status` is `'paid'` or `'completed'` within the target period, joined with `Quote -> PurchaseRequest -> PurchaseRequestCategory -> Category`.
   - Calculates and upserts `VendorSalesReport`:
     - `totalSales`, `totalOrders`, `averageOrderValue`
     - `categoryBreakdown` (`JSONB` mapping category name to sales total)
     - `bestCategory` & `bestCategorySales`
     - `previousMonthSales` & `growthPercentage`
2. **Analytics Endpoints (`/api/reports/*`):**
   - `GET /api/reports/latest`: Latest generated monthly report for the authenticated vendor.
   - `GET /api/reports/monthly?year=YYYY&month=MM`: Report for a specific month.
   - `GET /api/reports/custom?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD`: Aggregates stored reports across a custom date range.
   - `GET /api/reports/summary`: Lifetime summary (`totalReports`, `totalSalesAllTime`, `averageMonthlySales`, `bestCategoryOverall`, `latestReport`).
   - `POST /api/reports/generate?year=YYYY&month=MM`: On-demand monthly report generation for the authenticated vendor.
   - `POST /api/reports/generate-all?year=YYYY&month=MM`: Admin-only bulk generation across all active vendors.
3. **PDF Generation & Download (`GET /api/reports/download-pdf?year=YYYY&month=MM`):**
   - Generates (or refreshes) the vendor's monthly report and renders an in-memory PDF via **`pdfkit`** containing header, vendor info, financial summary, percentage category breakdown, best category highlight, and footer.
   - Responds with `Content-Type: application/pdf` and `Content-Disposition: attachment; filename=report-<year>-<month>.pdf`.
4. **Automated Cron & Email Delivery (`jobs/monthlyReportJob.ts` & `EmailService`):**
   - `MonthlyReportJob` schedules a `node-cron` task that calls `ReportService.generateReportsForAllVendors` and emails pending `VendorSalesReport` records via `EmailService.sendMonthlyReportEmail` (`nodemailer` SMTP), tracking `emailStatus` (`pending` / `sent` / `failed`) and `emailSentAt`.
   - *Note:* In `server/src/index.ts`, `// import './jobs/monthlyReportJob'` is currently commented out and the cron expression in `monthlyReportJob.ts` is set to `'*/10 * * * * *'` for testing (with `'0 9 1 * *'` noted in comments for monthly 1st-of-month execution).

---

## 3. System Architecture & Tech Stack

The backend follows a layered **Routes → Controllers (TSOA + Express) → Services → Repositories → Sequelize Models** architecture with `@automapper/core` DTO transformations, `UserFriendlyException` + global `errorHandler`, Winston structured logging (`X-Trace-ID` request tracing), and an internal `EventEmitter` bridge to Socket.IO.

| Layer / Capability | Technology / Library | Details / Purpose |
| :--- | :--- | :--- |
| **Backend Runtime & Language** | Node.js, TypeScript (`^5.8.3`) | Strict TS compilation (`dist/`), `ts-node-dev` for hot reload |
| **Web Framework** | Express (`^4.21.2`) | REST API, `helmet`, `cors`, `compression`, `cookie-parser` |
| **API Spec & Routing** | TSOA (`^6.6.0`), `swagger-ui-express` | OpenAPI 3 spec (`src/swagger/swagger.json`) served at `/docs-swagger` |
| **Database & ORM** | PostgreSQL, Sequelize (`^6.37.8`), `sequelize-typescript` (`^2.1.6`), `pg` | Decorator-based relational models, transactions, `sequelize.sync({ alter: true })` |
| **DTO Mapping** | `@automapper/core`, `@automapper/classes`, `@automapper/sequelize` | Decoupled model-to-DTO serialization |
| **Authentication & Security** | `jsonwebtoken`, `bcrypt`, `uuid`, `helmet` | Dual-role JWT access tokens, DB-persisted refresh token rotation, CORS allowlist |
| **Real-Time Communication** | Socket.IO (`^4.8.3`) + Node `EventEmitter` | Authenticated WebSockets, personal rooms & negotiation chat rooms |
| **Payment Gateway** | Stripe (`^22.3.2`) | Checkout Sessions, raw-body Webhook verification, Refunds |
| **PDF Generation** | PDFKit (`^0.19.1`) | Streaming in-memory PDF sales report generation |
| **Email & Scheduling** | Nodemailer (`^9.0.3`), `node-cron` (`^4.6.0`) | HTML report emails & scheduled monthly report job |
| **Logging** | Winston (`^3.19.0`) | JSON file logs (`logs/error.log`, `logs/combined.log`) & dev console output |
| **Frontend Framework** | React (`^19.2.7`), Vite (`^8.1.5`) | SPA with `react-router-dom` (`^7.18.2`), Axios (`^1.19.0`), `socket.io-client` |
| **Frontend Styling** | Tailwind CSS (`^4.3.3`), PostCSS, Autoprefixer | Utility-first UI styling via `@tailwindcss/vite` |
| **Testing & Load Testing** | Jest (`^30.4.2`), `ts-jest`, `supertest`, Artillery YAML | Unit tests (`QuoteService.test.ts`), load test scenario (`main-test.yml`) |
| **Containerization** | Docker (`server/Dockerfile`, `server/.dockerignore`) | Node 18 Alpine container template (currently commented out in `server/Dockerfile`) |

---

## 4. Project Folder Structure

```text
samart_vendor/
├── .gitignore                          # Root ignore rules for node_modules, .env, logs, dist, coverage
├── client/                             # React + Vite frontend application
│   ├── .env                            # Frontend Vite environment variables (VITE_API_URL, VITE_SOCKET_URL)
│   ├── index.html                      # SPA HTML entry point
│   ├── package.json                    # Frontend dependencies & Vite/ESLint scripts
│   ├── postcss.config.js               # PostCSS configuration
│   ├── tailwind.config.js              # Tailwind CSS configuration
│   ├── vite.config.js                  # Vite dev server (port 5173) & Tailwind plugin config
│   └── src/
│       ├── App.jsx                     # Router setup (/login, /buyer/*, /vendor/*)
│       ├── main.jsx                    # React DOM bootstrap
│       ├── api/                        # Axios instance with JWT interceptor & domain API wrappers
│       ├── componants/                 # ProtectedRoute & layout components (DashboardLayout, Navbar, Sidebar)
│       ├── context/                    # AuthContext managing JWT session & role hydration
│       ├── hooks/                      # Custom hooks (useAuth, useFetchGet)
│       └── pages/                      # Login, BuyerDashboard, BuyerRequests, CreatePurchaseRequest, VendorDashboard
└── server/                             # TypeScript + Express backend API & Socket.IO server
    ├── .dockerignore                   # Docker build context exclusions
    ├── .env                            # Backend environment configuration
    ├── Dockerfile                      # Node 18 Alpine container definition (template currently commented out)
    ├── jest.config.js                  # Jest + ts-jest test configuration
    ├── package.json                    # Backend dependencies & build/dev/test/tsoa scripts
    ├── tsconfig.json                   # TypeScript compiler configuration
    ├── tsoa.json                       # TSOA OpenAPI/routes generator config
    ├── logs/                           # Winston output logs (combined.log, error.log)
    └── src/
        ├── index.ts                    # Express bootstrap, middleware, Swagger UI, HTTP + Socket.IO server, DB sync
        ├── config/                     # Sequelize PostgreSQL connection, Stripe client, Swagger UI options
        ├── controllers/                # TSOA-annotated controllers (auth, buyer, vendor, category, PR, quote, negotiation, notification, order, payment, report)
        ├── db/models/                  # Sequelize-TypeScript models (Buyer, Vendor, Category, PurchaseRequest, Quote, NegotiationRoom/Message, Order, Payment, VendorSalesReport, RefreshToken, AuditLog, Notification, etc.)
        ├── dtos/                       # Request/Response DTOs, ResponseDto wrapper, UserFriendlyException
        ├── events/                     # Domain event listener placeholders
        ├── jobs/                       # node-cron scheduled monthly report generation & email dispatch job
        ├── load-tests/scenarios/       # Artillery load test scenario (main-test.yml)
        ├── mapper/                     # Centralized @automapper/core model-to-DTO mappings
        ├── middlewares/                # JWT authenticate, asyncHandler wrapper, global errorHandler
        ├── repositories/               # BaseRepo & domain data-access repositories
        ├── routes/                     # Express routers mounted under /api (including raw-body Stripe webhook)
        ├── services/                   # Core business logic & Jest unit tests (src/services/quote/__tests__/QuoteService.test.ts)
        ├── socket/                     # Socket.IO JWT auth, room management, and EventEmitter bridge
        ├── swagger/                    # Generated OpenAPI 3 swagger.json & custom Swagger JS
        ├── types/                      # Express Request user type augmentation (express.d.ts)
        └── utils/                      # JWT helpers, EventEmitter constants, Winston logger
```

---

## 5. API Endpoints Overview

All REST routes are mounted under `/api` in `server/src/index.ts`. Interactive OpenAPI documentation is available at `GET /docs-swagger`.

> **Authentication:** Endpoints marked **JWT** require `Authorization: Bearer <accessToken>` (`authenticate` middleware). Endpoints wrapped with `ResponseDto.ReturnResult` return `{ Success, Result, Error, StatusCode, UnAuthorizedRequest }`.

### Authentication (`/api/auth`)

| Method | Route | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/buyer/register` | Register a new buyer account | Public |
| `POST` | `/api/auth/vendor/register` | Register a new vendor account | Public |
| `POST` | `/api/auth/buyer/login` | Authenticate buyer and issue access + refresh tokens | Public |
| `POST` | `/api/auth/vendor/login` | Authenticate vendor and issue access + refresh tokens | Public |
| `POST` | `/api/auth/refresh` | Rotate refresh token and issue a new token pair | Public (Refresh Token) |
| `POST` | `/api/auth/logout` | Revoke refresh token | Public (Refresh Token) |

### Buyer, Vendor & Categories (`/api/buyer`, `/api/vendor`, `/api/categories`)

| Method | Route | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/buyer/profile` | Retrieve logged-in buyer profile | JWT (`buyer`) |
| `GET` | `/api/vendor/profile` | Retrieve logged-in vendor profile with subscribed categories | JWT (`vendor`) |
| `PUT` | `/api/vendor/categories` | Update vendor's subscribed category IDs | JWT (`vendor`) |
| `GET` | `/api/categories` | List all procurement categories | JWT |
| `GET` | `/api/categories/:id` | Get category details by ID | JWT |

### Purchase Requests & Quotes (`/api/purchase-requests`, `/api/quotes`)

| Method | Route | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/purchase-requests/open` | List all open purchase requests | JWT |
| `GET` | `/api/purchase-requests/my` | List purchase requests created by the logged-in buyer | JWT (`buyer`) |
| `POST` | `/api/purchase-requests` | Create a purchase request and notify matching vendors | JWT (`buyer`) |
| `GET` | `/api/purchase-requests/:id` | Get purchase request details (buyers restricted to own PRs) | JWT |
| `POST` | `/api/quotes` | Submit a quote against an open purchase request | JWT (`vendor`) |
| `GET` | `/api/quotes/my-quotes` | List quotes submitted by the logged-in vendor | JWT (`vendor`) |
| `GET` | `/api/quotes/purchase-request/:purchaseRequestId` | Compare all quotes submitted for a buyer's purchase request | JWT (`buyer`) |
| `POST` | `/api/quotes/select` | Select a quote to initiate negotiation | JWT (`buyer`) |
| `POST` | `/api/quotes/:quoteId/approve` | Approve quote, close PR, and atomically create an Order | JWT (`buyer`) |

### Negotiations & Notifications (`/api/negotiations`, `/api/notifications`)

| Method | Route | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/negotiations/room/quote/:quoteId` | Get or auto-create the negotiation room for a quote | JWT |
| `POST` | `/api/negotiations/messages` | Send a message in an active negotiation room (triggers Socket.IO broadcast) | JWT |
| `GET` | `/api/negotiations/rooms/:roomId/messages` | Retrieve message history for a negotiation room | JWT |
| `POST` | `/api/negotiations/rooms/:roomId/close` | Close an active negotiation room | JWT |
| `GET` | `/api/notifications/unread` | Fetch unread notifications for the authenticated user | JWT |
| `GET` | `/api/notifications` | Fetch all notifications for the authenticated user | JWT |
| `POST` | `/api/notifications/mark-read` | Mark notification IDs (`{ ids: number[] }`) as read | JWT |

### Orders, Payments & Stripe Webhooks (`/api/orders`, `/api/payments`, `/api/webhook`)

| Method | Route | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/orders/my-orders` | List all orders for the logged-in buyer | JWT (`buyer`) |
| `GET` | `/api/orders/:orderId` | Get order details by ID | JWT |
| `POST` | `/api/payments/create-checkout` | Create (or reuse) a Stripe Checkout session for an order | JWT (`buyer`) |
| `GET` | `/api/payments/order/:orderId` | Fetch payment & refund status for an order | JWT (`buyer` / `vendor`) |
| `POST` | `/api/payments/order/:orderId/refund` | Issue full or partial Stripe refund for a succeeded payment | JWT (`vendor` / `admin`) |
| `POST` | `/api/webhook` | Receive Stripe events (`checkout.session.completed`, `expired`, `charge.refunded`) | Stripe Signature (`stripe-signature`) |

### Vendor Sales Reports (`/api/reports`)

| Method | Route | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/latest` | Get the vendor's latest monthly sales report | JWT (`vendor`) |
| `GET` | `/api/reports/monthly` | Get report for a specific `?year=YYYY&month=MM` | JWT (`vendor`) |
| `GET` | `/api/reports/custom` | Aggregate reports across `?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD` | JWT (`vendor`) |
| `GET` | `/api/reports/summary` | Get dashboard summary (all-time sales, avg monthly sales, best category) | JWT (`vendor`) |
| `POST` | `/api/reports/generate` | Generate/refresh monthly report for `?year=YYYY&month=MM` | JWT (`vendor`) |
| `POST` | `/api/reports/generate-all` | Generate monthly reports for all active vendors (`?year=YYYY&month=MM`) | JWT (`admin`) |
| `GET` | `/api/reports/download-pdf` | Generate and download a PDF sales report (`?year=YYYY&month=MM`) | JWT (`vendor`) |

---

## 6. Environment Variables

All environment variables below are extracted directly from `process.env` (backend) and `import.meta.env` (frontend) usage across the codebase. Use placeholder values only—never commit real credentials.

### Backend (`server/.env`)

```env
# Server & Runtime
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
APP_URL=http://localhost:5173

# PostgreSQL Database (Required by src/config/database.ts)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_vendor_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# JWT Authentication (Used by src/utils/jwt.ts)
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_ACCESS_EXPIRY=180m
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_REFRESH_EXPIRY=7d

# Stripe Payment Gateway (Used by src/config/stripe.ts & PaymentWebhook.ts)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# SMTP / Nodemailer (Used by src/services/email/EmailService.ts)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@example.com
SMTP_PASS=your_smtp_app_password
SMTP_FROM=noreply@b2bplatform.com
```

> **Implementation Notes:**
> - `server/src/utils/jwt.ts` reads `process.env.JWT_ACCESS_SECRET` (falling back to `"default_access_secret"` if unset). Ensure `JWT_ACCESS_SECRET` is defined in `server/.env` (if your `.env` currently uses `JWT_SECRET`, rename or mirror it as `JWT_ACCESS_SECRET`).
> - `FRONTEND_URL` controls Stripe Checkout redirect URLs (`PaymentService.ts`), `CLIENT_URL` is added to CORS and Socket.IO allowed origins (`index.ts`, `socketManager.ts`), and `APP_URL` is used in report email dashboard links (`EmailService.ts`).

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 7. Installation, Local Setup & Docker Run Commands

### Prerequisites

- **Node.js** v18+ (v22 recommended based on `@types/node: ^22.20.1`)
- **PostgreSQL** v14+ running locally or in Docker
- **Stripe CLI** (optional, for forwarding local Stripe webhook events)

---

### Option A: Local Development Setup

#### 1. Clone & Configure Environment Files

```bash
git clone <repository-url>
cd samart_vendor
```

Create `server/.env` and `client/.env` using the templates in [Environment Variables](#6-environment-variables), and ensure your target PostgreSQL database (`DB_NAME`) exists:

```sql
CREATE DATABASE smart_vendor_db;
```

#### 2. Install & Run the Backend Server

```bash
cd server
npm install

# Optional: regenerate OpenAPI Swagger spec and TSOA routes
npm run tsoa:build

# Start development server with hot-reload (runs on PORT, e.g. 5000)
npm run dev
```

For production builds:

```bash
cd server
npm run build
npm start
```

- **API Base URL:** `http://localhost:5000/api`
- **Swagger UI:** `http://localhost:5000/docs-swagger`

#### 3. Install & Run the Frontend Client

Open a new terminal from the project root:

```bash
cd client
npm install
npm run dev
```

- **Frontend URL:** `http://localhost:5173`

For a production frontend build:

```bash
cd client
npm run build
npm run preview
```

#### 4. Forward Stripe Webhooks Locally (Optional)

```bash
stripe listen --forward-to localhost:5000/api/webhook
```

Copy the printed signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET` inside `server/.env`.

#### 5. Run Backend Tests

```bash
cd server
npm test
```

---

### Option B: Running the Backend via Docker

> **Note:** `server/Dockerfile` currently contains commented-out instructions (`# FROM node:18-alpine ...`). Uncomment lines 1–8 in `server/Dockerfile` before building the Docker image:
>
> ```dockerfile
> FROM node:18-alpine
> WORKDIR /app
> COPY package*.json ./
> RUN npm install
> COPY . .
> RUN npm run build
> EXPOSE 3000
> CMD ["npm", "start"]
> ```

#### 1. Start PostgreSQL in Docker (if not running natively)

```bash
docker run -d \
  --name smart-vendor-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_postgres_password \
  -e POSTGRES_DB=smart_vendor_db \
  -p 5432:5432 \
  postgres:16-alpine
```

#### 2. Build & Run the Server Container

Make sure `PORT` in `server/.env` matches the exposed/mapped container port (e.g., `PORT=5000` or `PORT=3000`), and set `DB_HOST=host.docker.internal` (macOS/Windows) or your Docker network host when connecting to PostgreSQL outside the container:

```bash
cd server
docker build -t smart-vendor-server .

docker run -d \
  --name smart-vendor-server \
  --env-file .env \
  -p 5000:5000 \
  smart-vendor-server
```
