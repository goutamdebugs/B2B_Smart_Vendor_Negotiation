import express from "express";
import { ReportController } from "../../controllers/report/ReportController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class ReportRoute {
  public router: express.Router;

  constructor(private controller: ReportController = new ReportController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupGetLatestRoute();
    this.setupGetMonthlyRoute();
    this.setupGetCustomRoute();
    this.setupGetSummaryRoute();
    this.setupGenerateReportRoute();
    this.setupGenerateAllReportsRoute();
  }

  /**
   * GET /reports/latest - Get latest report for logged-in vendor
   */
  private setupGetLatestRoute(): void {
    this.router.get(
      "/latest",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.getLatestReport(req)
      )
    );
  }

  /**
   * GET /reports/monthly?year=2026&month=8 - Get monthly report
   */
  private setupGetMonthlyRoute(): void {
    this.router.get(
      "/monthly",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.getMonthlyReport(
          req,
          Number(req.query.year),
          Number(req.query.month)
        )
      )
    );
  }

  /**
   * GET /reports/custom?fromDate=2026-01-01&toDate=2026-07-31 - Get custom date range report
   */
  private setupGetCustomRoute(): void {
    this.router.get(
      "/custom",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.getCustomReport(
          req,
          req.query.fromDate as string,
          req.query.toDate as string
        )
      )
    );
  }

  /**
   * GET /reports/summary - Get report summary for vendor dashboard
   */
  private setupGetSummaryRoute(): void {
    this.router.get(
      "/summary",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.getReportSummary(req)
      )
    );
  }

  /**
   * POST /reports/generate?year=2026&month=8 - Generate report for logged-in vendor
   */
  private setupGenerateReportRoute(): void {
    this.router.post(
      "/generate",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.generateReport(
          req,
          Number(req.query.year),
          Number(req.query.month)
        )
      )
    );
  }

  /**
   * POST /reports/generate-all?year=2026&month=8 - Generate reports for all vendors (Admin only)
   */
  private setupGenerateAllReportsRoute(): void {
    this.router.post(
      "/generate-all",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.generateAllReports(
          req,
          Number(req.query.year),
          Number(req.query.month)
        )
      )
    );
  }
}