import "reflect-metadata";
import "./mapper";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger/swagger.json";
import routes from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import sequelize from "./config/database";
import http from "http";
import { initSocket } from "./socket/socketManager";
import crypto from "crypto";
import logger from "./utils/logger";
// import './jobs/monthlyReportJob'

const app = express();
const server = http.createServer(app);
initSocket(server);

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5000",
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Request Tracking Middleware
app.use((req: any, res, next) => {
  req.startTime = Date.now();
  req.traceId = crypto.randomUUID();

  res.setHeader("X-Trace-ID", req.traceId);

  next();
});

// 3. Apply CORS middleware
app.use(cors(corsOptions));

// Handle preflight OPTIONS requests across all routes
app.options("*", cors(corsOptions));
app.use(compression());

// ---------------------------------------------------------------------------
// Body Parsing & Cookies
// ---------------------------------------------------------------------------

// Conditionally apply express.json() to everything EXCEPT the webhook route.
// This preserves the raw Buffer for Stripe signature verification inside the WebhookRoute.
app.use((req, res, next) => {
  if (req.originalUrl.includes("/webhook")) {
    next();
  } else {
    express.json()(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ---------------------------------------------------------------------------
// Swagger Documentation
// ---------------------------------------------------------------------------
const swaggerCustomOptions = {
  swaggerOptions: {
    requestInterceptor: (request: any) => {
      request.credentials = "include";
      return request;
    },
  },
};
app.use(
  "/docs-swagger",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, swaggerCustomOptions)
);

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------
app.use("/api", routes);

// ---------------------------------------------------------------------------
// Global Error Handler (must be registered after all routes)
// ---------------------------------------------------------------------------
app.use(errorHandler);

// ---------------------------------------------------------------------------
// Database Connection & Server Start
// ---------------------------------------------------------------------------
const PORT = process.env.PORT;

async function bootstrap() {
  try {
    await sequelize.authenticate();
    logger.info("Database connected successfully.");
    // await sequelize.sync({ alter: true });
    // logger.info("Database models synchronized.");
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Swagger docs: http://localhost:${PORT}/docs-swagger`);
    });
  } catch (error: any) {
    logger.error("Database connection failed on startup", {
      error: {
        name: error.name || "Error",
        message: error.message,
        stack: error.stack,
      },
    });
    process.exit(1);
  }
}

bootstrap();

export default app;