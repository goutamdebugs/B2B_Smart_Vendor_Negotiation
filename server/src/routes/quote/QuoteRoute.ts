import express from "express";
import { QuoteController } from "../../controllers/quote/QuoteController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class QuoteRoute {
  public router: express.Router;

  constructor(private controller: QuoteController = new QuoteController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupSubmitQuoteRoute();
    this.setupGetQuotesForPRRoute();
    this.setupSelectQuoteRoute();
    this.setupApproveQuoteRoute();
    this.setUpMyQ()
  }

  private setupSubmitQuoteRoute(): void {
    // submitQuote expects the Express request (for vendor info) and the body
    this.router.post(
      "/",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.submitQuote(req, req.body),
      ),
    );
  }

  private setupGetQuotesForPRRoute(): void {
    // getQuotesForPR expects the purchaseRequestId from URL
    this.router.get(
      "/purchase-request/:purchaseRequestId",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getQuotesForPR(Number(req.params.purchaseRequestId)),
      ),
    );
  }

  private setupSelectQuoteRoute(): void {
    // selectQuote expects the Express request (for buyer info) and the body
    this.router.post(
      "/select",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.selectQuote(req, req.body),
      ),
    );
  }

  private setupApproveQuoteRoute(): void {
    // approveQuote expects the Express request (for buyer info) and the quoteId from URL
    this.router.post(
      "/:quoteId/approve",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.approveQuote(req, Number(req.params.quoteId)),
      ),
    );
  }

  private setUpMyQ(): void {
    this.router.get("/my-quotes", authenticate, async (req, res, next) => {
      try {
        const response = await this.controller.getMyQuotes(req);
        res.json(response);
      } catch (error) {
        next(error);
      }
    });
  }
}
