// src/services/report/ReportService.ts
import { Op, Transaction } from "sequelize";
import { ReportRepo } from "../../repositories/report/ReportRepo";
import { mapper } from "../../mapper";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { VendorSalesReportDto } from "../../dtos/report/VendorSalesReportDto";
import { ReportSummaryDto } from "../../dtos/report/ReportSummaryDto";
import { GenerateReportRequestDto } from "../../dtos/report/GenerateReportRequestDto";
import { GenerateReportResponseDto } from "../../dtos/report/GenerateReportResponseDto";
import VendorSalesReport from "../../db/models/VendorSalesReport";
import Vendor from "../../db/models/Vendor";
import Order from "../../db/models/Order";
import Quote from "../../db/models/Quote";
import PurchaseRequest from "../../db/models/PurchaseRequest";
import PurchaseRequestCategory from "../../db/models/PurchaseRequestCategory";
import Category from "../../db/models/Category";

export class ReportService {
  constructor(private reportRepo: ReportRepo = new ReportRepo()) {}

  /**
   * Generate monthly report for a specific vendor
   */
  async generateMonthlyReport(
    vendorId: number,
    year: number,
    month: number,
    transaction?: Transaction
  ): Promise<VendorSalesReportDto> {
    // No security check needed here - vendorId comes from token
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    // Calculate sales data
    const salesData = await this.calculateSalesData(vendorId, startDate, endDate);

    // Get previous month's sales for growth calculation
    const previousMonthStart = new Date(year, month - 2, 1);
    const previousMonthEnd = new Date(year, month - 1, 0);
    const previousSales = await this.calculateTotalSales(vendorId, previousMonthStart, previousMonthEnd);

    // Calculate growth percentage
    let growthPercentage = null;
    if (previousSales > 0) {
      growthPercentage = ((salesData.totalSales - previousSales) / previousSales) * 100;
    }

    // Get vendor details
    const vendor = await Vendor.findByPk(vendorId);
    if (!vendor) {
      throw new UserFriendlyException("Vendor not found", 404);
    }

    // Create or update report
    const reportData = {
      vendorId,
      reportMonth: startDate,
      totalSales: salesData.totalSales,
      totalOrders: salesData.totalOrders,
      averageOrderValue: salesData.totalOrders > 0 ? salesData.totalSales / salesData.totalOrders : 0,
      categoryBreakdown: salesData.categoryBreakdown,
      bestCategory: salesData.bestCategory,
      bestCategorySales: salesData.bestCategorySales,
      growthPercentage,
      previousMonthSales: previousSales,
      reportGeneratedAt: new Date(),
      emailStatus: 'pending' as const
    };

    // Check if report already exists
    const existingReport = await this.reportRepo.findByVendorAndPeriod(vendorId, startDate);
    let report: VendorSalesReport;
    
    if (existingReport) {
      await existingReport.update(reportData, { transaction });
      report = existingReport;
    } else {
      report = await this.reportRepo.create(reportData, transaction);
    }

    // Map to DTO
    const reportDto = mapper.map(report, VendorSalesReport, VendorSalesReportDto);
    reportDto.vendorEmail = vendor.email;
    reportDto.vendorName = vendor.contactPerson || vendor.companyName;

    return reportDto;
  }

  /**
   * Calculate sales data for a vendor within date range
   */
  private async calculateSalesData(
    vendorId: number,
    fromDate: Date,
    toDate: Date
  ): Promise<{
    totalSales: number;
    totalOrders: number;
    categoryBreakdown: Record<string, number>;
    bestCategory: string;
    bestCategorySales: number;
  }> {
    // Get all completed orders for this vendor in date range
    const orders = await Order.findAll({
      where: {
        vendorId,
        status: ['paid', 'completed'],
        createdAt: {
          [Op.between]: [fromDate, toDate]
        }
      },
      include: [
        {
          model: Quote,
          include: [
            {
              model: PurchaseRequest,
              include: [
                {
                  model: PurchaseRequestCategory,
                  include: [Category]
                }
              ]
            }
          ]
        }
      ]
    });

    if (orders.length === 0) {
      return {
        totalSales: 0,
        totalOrders: 0,
        categoryBreakdown: {},
        bestCategory: '',
        bestCategorySales: 0
      };
    }

    // Calculate totals
    let totalSales = 0;
    const categoryBreakdown: Record<string, number> = {};

    orders.forEach(order => {
      totalSales += Number(order.totalAmount);

      // Get categories from order
      const quote = order.quote as any;
      if (quote && quote.purchaseRequest) {
        const purchaseRequest = quote.purchaseRequest as any;
        if (purchaseRequest.purchaseRequestCategories) {
          purchaseRequest.purchaseRequestCategories.forEach((prc: any) => {
            const categoryName = prc.category?.name || 'Uncategorized';
            categoryBreakdown[categoryName] = (categoryBreakdown[categoryName] || 0) + Number(order.totalAmount);
          });
        }
      }
    });

    // Find best category
    let bestCategory = '';
    let bestCategorySales = 0;
    Object.entries(categoryBreakdown).forEach(([category, sales]) => {
      if (sales > bestCategorySales) {
        bestCategory = category;
        bestCategorySales = sales;
      }
    });

    return {
      totalSales,
      totalOrders: orders.length,
      categoryBreakdown,
      bestCategory,
      bestCategorySales
    };
  }

  /**
   * Calculate total sales for a vendor within date range
   */
  private async calculateTotalSales(
    vendorId: number,
    fromDate: Date,
    toDate: Date
  ): Promise<number> {
    const result = await Order.sum('totalAmount', {
      where: {
        vendorId,
        status: ['paid', 'completed'],
        createdAt: {
          [Op.between]: [fromDate, toDate]
        }
      }
    });

    return result || 0;
  }

  /**
   * Get vendor report for specific month
   */
  async getVendorMonthlyReport(
    vendorId: number,
    year: number,
    month: number
  ): Promise<VendorSalesReportDto | null> {
    // No security check needed - vendorId comes from token
    const startDate = new Date(year, month - 1, 1);
    const report = await this.reportRepo.findByVendorAndPeriod(vendorId, startDate);
    
    if (!report) {
      return null;
    }

    const vendor = await Vendor.findByPk(vendorId);
    const reportDto = mapper.map(report, VendorSalesReport, VendorSalesReportDto);
    if (vendor) {
      reportDto.vendorEmail = vendor.email;
      reportDto.vendorName = vendor.contactPerson || vendor.companyName;
    }

    return reportDto;
  }

  /**
   * Get vendor report for custom date range
   */
  async getVendorCustomReport(
    vendorId: number,
    fromDate: Date,
    toDate: Date
  ): Promise<GenerateReportResponseDto> {
    // No security check needed - vendorId comes from token
    const reports = await this.reportRepo.findByVendorAndDateRange(vendorId, fromDate, toDate);

    if (reports.length === 0) {
      throw new UserFriendlyException("No reports found for this date range", 404);
    }

    // Combine all reports
    let totalSales = 0;
    let totalOrders = 0;
    const categoryBreakdown: Record<string, number> = {};

    reports.forEach(report => {
      totalSales += Number(report.totalSales);
      totalOrders += report.totalOrders;

      Object.entries(report.categoryBreakdown).forEach(([category, sales]) => {
        categoryBreakdown[category] = (categoryBreakdown[category] || 0) + sales;
      });
    });

    // Find best category
    let bestCategory = '';
    let bestCategorySales = 0;
    Object.entries(categoryBreakdown).forEach(([category, sales]) => {
      if (sales > bestCategorySales) {
        bestCategory = category;
        bestCategorySales = sales;
      }
    });

    const vendor = await Vendor.findByPk(vendorId);
    if (!vendor) {
      throw new UserFriendlyException("Vendor not found", 404);
    }

    // Create response DTO
    const responseDto = new GenerateReportResponseDto();
    responseDto.success = true;
    responseDto.data = mapper.map(reports[0], VendorSalesReport, VendorSalesReportDto);
    responseDto.data.vendorEmail = vendor.email;
    responseDto.data.vendorName = vendor.contactPerson || vendor.companyName;
    responseDto.data.totalSales = totalSales;
    responseDto.data.totalOrders = totalOrders;
    responseDto.data.categoryBreakdown = categoryBreakdown;
    responseDto.data.bestCategory = bestCategory;
    responseDto.data.bestCategorySales = bestCategorySales;

    return responseDto;
  }

  /**
   * Generate reports for all vendors for a specific month
   */
  async generateReportsForAllVendors(
    year: number,
    month: number
  ): Promise<{
    total: number;
    success: number;
    failed: number;
    errors: string[];
  }> {
    // This is for admin only - security check done in controller
    const vendors = await Vendor.findAll({
      where: { isActive: true }
    });

    const result = {
      total: vendors.length,
      success: 0,
      failed: 0,
      errors: [] as string[]
    };

    for (const vendor of vendors) {
      try {
        await this.generateMonthlyReport(vendor.id, year, month);
        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push(`Vendor ${vendor.id} (${vendor.email}): ${error.message}`);
      }
    }

    return result;
  }

  /**
   * Get latest report for vendor
   */
  async getLatestReport(vendorId: number): Promise<VendorSalesReportDto | null> {
    // No security check needed - vendorId comes from token
    const report = await this.reportRepo.findLatestByVendor(vendorId);
    
    if (!report) {
      return null;
    }

    const vendor = await Vendor.findByPk(vendorId);
    const reportDto = mapper.map(report, VendorSalesReport, VendorSalesReportDto);
    if (vendor) {
      reportDto.vendorEmail = vendor.email;
      reportDto.vendorName = vendor.contactPerson || vendor.companyName;
    }

    return reportDto;
  }

  /**
   * Get report summary for vendor dashboard
   */
  async getVendorReportSummary(vendorId: number): Promise<{
    latestReport: VendorSalesReportDto | null;
    totalReports: number;
    totalSalesAllTime: number;
    averageMonthlySales: number;
    bestCategoryOverall: string;
  }> {
    // No security check needed - vendorId comes from token
    const allReports = await this.reportRepo.findByVendorId(vendorId);
    const latestReport = allReports.length > 0 ? allReports[0] : null;

    let totalSalesAllTime = 0;
    const categoryAggregation: Record<string, number> = {};

    allReports.forEach(report => {
      totalSalesAllTime += Number(report.totalSales);
      Object.entries(report.categoryBreakdown).forEach(([category, sales]) => {
        categoryAggregation[category] = (categoryAggregation[category] || 0) + sales;
      });
    });

    let bestCategoryOverall = '';
    let maxSales = 0;
    Object.entries(categoryAggregation).forEach(([category, sales]) => {
      if (sales > maxSales) {
        bestCategoryOverall = category;
        maxSales = sales;
      }
    });

    let latestReportDto = null;
    if (latestReport) {
      const vendor = await Vendor.findByPk(vendorId);
      latestReportDto = mapper.map(latestReport, VendorSalesReport, VendorSalesReportDto);
      if (vendor) {
        latestReportDto.vendorEmail = vendor.email;
        latestReportDto.vendorName = vendor.contactPerson || vendor.companyName;
      }
    }

    return {
      latestReport: latestReportDto,
      totalReports: allReports.length,
      totalSalesAllTime,
      averageMonthlySales: allReports.length > 0 ? totalSalesAllTime / allReports.length : 0,
      bestCategoryOverall
    };
  }
}