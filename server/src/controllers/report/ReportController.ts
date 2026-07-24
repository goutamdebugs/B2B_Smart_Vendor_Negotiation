// src/controllers/report/ReportController.ts
import { Controller, Get, Route, Tags, Security, Path, Query, Post, Request } from "tsoa";
import { ReportService } from "../../services/report/ReportService";
import { VendorSalesReportDto } from "../../dtos/report/VendorSalesReportDto";
import { GenerateReportResponseDto } from "../../dtos/report/GenerateReportResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { Request as ExpressRequest } from "express";

@Route("reports")
@Tags("Report")
@Security("jwt")
export class ReportController extends Controller {
  constructor(private reportService: ReportService = new ReportService()) {
    super();
  }

  /**
   * Get latest report for the logged-in vendor
   */
  @Get("latest")
  public async getLatestReport(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<VendorSalesReportDto | null>> {
    const vendorId = req.user?.id;
    
    if (!vendorId) {
      throw new UserFriendlyException("Vendor not authenticated", 401);
    }

    return ResponseDto.ReturnResult(() => 
      this.reportService.getLatestReport(vendorId)
    );
  }

  /**
   * Get monthly report for the logged-in vendor
   */
  @Get("monthly")
  public async getMonthlyReport(
    @Request() req: ExpressRequest,
    @Query() year: number,
    @Query() month: number
  ): Promise<ResponseDto<VendorSalesReportDto | null>> {
    const vendorId = req.user?.id;
    
    if (!vendorId) {
      throw new UserFriendlyException("Vendor not authenticated", 401);
    }

    if (!year || !month || month < 1 || month > 12 || year < 2000) {
      throw new UserFriendlyException("Invalid year or month", 400);
    }

    return ResponseDto.ReturnResult(() => 
      this.reportService.getVendorMonthlyReport(vendorId, year, month)
    );
  }

  /**
   * Get custom report for a date range for the logged-in vendor
   */
  @Get("custom")
  public async getCustomReport(
    @Request() req: ExpressRequest,
    @Query() fromDate: string,
    @Query() toDate: string
  ): Promise<ResponseDto<GenerateReportResponseDto|null>> {
    const vendorId = req.user?.id;
    
    if (!vendorId) {
      throw new UserFriendlyException("Vendor not authenticated", 401);
    }

    return ResponseDto.ReturnResult(async () => {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      
      if (isNaN(from.getTime()) || isNaN(to.getTime())) {
        throw new UserFriendlyException("Invalid date format. Use YYYY-MM-DD", 400);
      }
      
      if (from > to) {
        throw new UserFriendlyException("From date must be before to date", 400);
      }
      
      return await this.reportService.getVendorCustomReport(vendorId, from, to);
    });
  }

  /**
   * Get report summary for vendor dashboard
   */
  @Get("summary")
  public async getReportSummary(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<{
    latestReport: VendorSalesReportDto | null;
    totalReports: number;
    totalSalesAllTime: number;
    averageMonthlySales: number;
    bestCategoryOverall: string;
  }|null>> {
    const vendorId = req.user?.id;
    
    if (!vendorId) {
      throw new UserFriendlyException("Vendor not authenticated", 401);
    }

    return ResponseDto.ReturnResult(() => 
      this.reportService.getVendorReportSummary(vendorId)
    );
  }

  /**
   * Generate report for the logged-in vendor for a specific month
   */
  @Post("generate")
  public async generateReport(
    @Request() req: ExpressRequest,
    @Query() year: number,
    @Query() month: number
  ): Promise<ResponseDto<VendorSalesReportDto|null>> {
    const vendorId = req.user?.id;
    
    if (!vendorId) {
      throw new UserFriendlyException("Vendor not authenticated", 401);
    }

    if (!year || !month || month < 1 || month > 12 || year < 2000) {
      throw new UserFriendlyException("Invalid year or month", 400);
    }

    return ResponseDto.ReturnResult(() => 
      this.reportService.generateMonthlyReport(vendorId, year, month)
    );
  }

  /**
   * Generate reports for all vendors for a specific month (Admin only)
   */
  @Post("generate-all")
  public async generateAllReports(
    @Request() req: ExpressRequest,
    @Query() year: number,
    @Query() month: number
  ): Promise<ResponseDto<{
    total: number;
    success: number;
    failed: number;
    errors: string[];
  }|null>> {
    const user = req.user;
    
    // Admin check (only system admins can generate reports for all vendors)
    if (!user || user.userType !== 'admin') {
      throw new UserFriendlyException("Only admins can generate reports for all vendors", 403);
    }

    if (!year || !month || month < 1 || month > 12 || year < 2000) {
      throw new UserFriendlyException("Invalid year or month", 400);
    }

    return ResponseDto.ReturnResult(() => 
      this.reportService.generateReportsForAllVendors(year, month)
    );
  }

@Get("download-pdf")
public async downloadPDF(
  @Request() req: ExpressRequest,
  @Query() year?: number,
  @Query() month?: number
): Promise<any> {
  const vendorId = req.user?.id;
  
  if (!vendorId) {
    throw new UserFriendlyException("Vendor not authenticated", 401);
  }

  // ✅ Report Generate করুন
  const report = await this.reportService.generateMonthlyReport(vendorId, year!, month!);
  
  // ✅ PDF Generate করুন
  const pdfBuffer = await this.reportService.generatePDF(report);
  
  // ✅ PDF Response পাঠান
  return {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=report-${year}-${month}.pdf`
    },
    body: pdfBuffer
  };
}
}

