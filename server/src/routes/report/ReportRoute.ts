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
    this.setupDownloadPdfRoute();
  }

 
  private setupGetLatestRoute(): void {
    this.router.get(
      "/latest",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.getLatestReport(req)
      )
    );
  }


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


  private setupGetSummaryRoute(): void {
    this.router.get(
      "/summary",
      authenticate,
      asyncHandler(async (req, res, next) => 
        this.controller.getReportSummary(req)
      )
    );
  }

 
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
  // src/routes/report/ReportRoute.ts

// src/routes/report/ReportRoute.ts

private setupDownloadPdfRoute(): void {
  this.router.get(
    "/download-pdf",
    authenticate,
    asyncHandler(async (req, res) => {
      const result = await this.controller.downloadPDF(
        req,
        Number(req.query.year),
        Number(req.query.month)
      );
      
      
      if (!result || !result.body) {
        throw new Error("PDF generation failed");
      }
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=report-${req.query.year}-${req.query.month}.pdf`);
      res.send(result.body);
    })
  );
}
}


