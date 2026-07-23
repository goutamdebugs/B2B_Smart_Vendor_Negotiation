// src/services/email/EmailService.ts
import { ReportService } from "../report/ReportService";
import { VendorSalesReportDto } from "../../dtos/report/VendorSalesReportDto";
import { EmailRequestDto } from "../../dtos/email/EmailRequestDto";
import { EmailResponseDto } from "../../dtos/email/EmailResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import VendorSalesReport from "../../db/models/VendorSalesReport";
import Vendor from "../../db/models/Vendor";


import nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

export class EmailService {
  private transporter: Transporter;
  private reportService: ReportService;

  constructor() {
    
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    this.reportService = new ReportService();
  }

  /**
   * Send monthly report email to a vendor
   */
  async sendMonthlyReportEmail(
    report: VendorSalesReport,
    transaction?: any
  ): Promise<EmailResponseDto> {
    try {
      // Get vendor details
      const vendor = await Vendor.findByPk(report.vendorId);
      if (!vendor) {
        throw new UserFriendlyException("Vendor not found", 404);
      }

      // Map to DTO
      const reportDto = this.mapToReportDto(report, vendor);

      // Generate HTML content
      const htmlContent = this.generateReportHTML(reportDto);

      // Send email
      const emailRequest: EmailRequestDto = {
        to: vendor.email,
        subject: `Monthly Sales Report - ${this.formatMonth(report.reportMonth)}`,
        template: 'monthly_report',
        data: reportDto,
        attachments: [] 
      };

      const result = await this.sendEmail(emailRequest);

      // Update report status
      await report.update({
        emailStatus: result.success ? 'sent' : 'failed',
        emailSentAt: result.success ? new Date() : null
      }, { transaction });

      return result;
    } catch (error: any) {
      // Update status to failed
      await report.update({
        emailStatus: 'failed'
      }, { transaction });

      return {
        success: false,
        error: error.message || 'Failed to send email',
        sentAt: new Date()
      };
    }
  }

  /**
   * Send bulk monthly reports to all vendors
   */
  async sendBulkMonthlyReports(
    year: number,
    month: number
  ): Promise<{
    total: number;
    sent: number;
    failed: number;
    errors: string[];
  }> {
    // Get all pending reports for this month
    const reports = await VendorSalesReport.findAll({
      where: {
        emailStatus: 'pending',
        reportMonth: new Date(year, month - 1, 1)
      },
      include: ['vendor']
    });

    const result = {
      total: reports.length,
      sent: 0,
      failed: 0,
      errors: [] as string[]
    };

    for (const report of reports) {
      try {
        const emailResult = await this.sendMonthlyReportEmail(report);
        if (emailResult.success) {
          result.sent++;
        } else {
          result.failed++;
          result.errors.push(`Vendor ${report.vendorId}: ${emailResult.error}`);
        }
      } catch (error: any) {
        result.failed++;
        result.errors.push(`Vendor ${report.vendorId}: ${error.message}`);
      }
    }

    return result;
  }

  /**
   * Send custom report email
   */
  async sendCustomReportEmail(
    vendorId: number,
    fromDate: Date,
    toDate: Date
  ): Promise<EmailResponseDto> {
    const vendor = await Vendor.findByPk(vendorId);
    if (!vendor) {
      throw new UserFriendlyException("Vendor not found", 404);
    }

    // Get custom report data
    const reportData = await this.reportService.getVendorCustomReport(vendorId, fromDate, toDate);
    
    if (!reportData.success) {
      throw new UserFriendlyException("Failed to generate report", 500);
    }

    // Generate HTML content
    const htmlContent = this.generateCustomReportHTML(reportData.data!, fromDate, toDate);

    const emailRequest: EmailRequestDto = {
      to: vendor.email,
      subject: `Custom Sales Report - ${this.formatDate(fromDate)} to ${this.formatDate(toDate)}`,
      template: 'custom_report',
      data: reportData.data!,
      attachments: [] // Optional: Add PDF attachment
    };

    return await this.sendEmail(emailRequest);
  }

  /**
   * Send email using nodemailer
   */
  private async sendEmail(request: EmailRequestDto): Promise<EmailResponseDto> {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || 'noreply@b2bplatform.com',
        to: request.to,
        subject: request.subject,
        html: this.generateReportHTML(request.data),
        attachments: request.attachments || []
      };

      const info = await this.transporter.sendMail(mailOptions);

      return {
        success: true,
        messageId: info.messageId,
        sentAt: new Date()
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Email sending failed',
        sentAt: new Date()
      };
    }
  }

  /**
   * Generate HTML email template for monthly report
   */
  private generateReportHTML(data: VendorSalesReportDto): string {
    const categoryRows = Object.entries(data.categoryBreakdown)
      .map(([category, sales]) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${category}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">$${sales.toFixed(2)}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">
            ${data.totalSales > 0 ? ((sales / data.totalSales) * 100).toFixed(1) : 0}%
          </td>
        </tr>
      `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .summary { background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .summary-item { display: inline-block; margin: 0 20px; }
          .summary-label { font-weight: bold; color: #666; }
          .summary-value { font-size: 24px; font-weight: bold; color: #333; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background: #4CAF50; color: white; padding: 10px; text-align: left; }
          .best-category { background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
          .growth-positive { color: green; }
          .growth-negative { color: red; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📊 Monthly Sales Report</h1>
            <p>${this.formatMonth(data.reportPeriod)}</p>
          </div>

          <div class="summary">
            <div class="summary-item">
              <div class="summary-label">Total Sales</div>
              <div class="summary-value">$${data.totalSales.toFixed(2)}</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">Total Orders</div>
              <div class="summary-value">${data.totalOrders}</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">Average Order</div>
              <div class="summary-value">$${data.averageOrderValue.toFixed(2)}</div>
            </div>
            ${data.growthPercentage !== null ? `
            <div class="summary-item">
              <div class="summary-label">Growth</div>
              <div class="summary-value ${data.growthPercentage >= 0 ? 'growth-positive' : 'growth-negative'}">
                ${data.growthPercentage >= 0 ? '+' : ''}${data.growthPercentage.toFixed(1)}%
              </div>
            </div>
            ` : ''}
          </div>

          <h2>Category Breakdown</h2>
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Sales</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              ${categoryRows}
            </tbody>
          </table>

          <div class="best-category">
            <strong>🏆 Best Category:</strong> ${data.bestCategory} 
            ($${data.bestCategorySales.toFixed(2)})
          </div>

          ${data.previousMonthSales !== null ? `
          <div style="margin-top: 20px; padding: 15px; background: #e8f5e9; border-radius: 5px;">
            <strong>📈 Comparison:</strong><br>
            Previous Month Sales: $${data.previousMonthSales.toFixed(2)}<br>
            ${data.growthPercentage !== null ? `Growth: ${data.growthPercentage >= 0 ? '+' : ''}${data.growthPercentage.toFixed(1)}%` : ''}
          </div>
          ` : ''}

          <div class="footer">
            <p>This is an automated report generated by B2B Procurement Platform.</p>
            <p>Generated: ${new Date(data.reportGeneratedAt).toLocaleString()}</p>
            <p><a href="${process.env.APP_URL}/vendor/dashboard/reports">View Full Dashboard</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate HTML for custom report
   */
  private generateCustomReportHTML(
    data: VendorSalesReportDto,
    fromDate: Date,
    toDate: Date
  ): string {
    return `
      <h1>📊 Custom Sales Report</h1>
      <p>Period: ${this.formatDate(fromDate)} to ${this.formatDate(toDate)}</p>
      ${this.generateReportHTML(data)}
    `;
  }

  /**
   * Map model to DTO
   */
  private mapToReportDto(report: VendorSalesReport, vendor: Vendor): VendorSalesReportDto {
    const dto = new VendorSalesReportDto();
    dto.vendorId = report.vendorId;
    dto.vendorEmail = vendor.email;
    dto.vendorName = vendor.contactPerson || vendor.companyName;
    dto.reportPeriod = report.reportMonth;
    dto.totalSales = Number(report.totalSales);
    dto.totalOrders = report.totalOrders;
    dto.averageOrderValue = Number(report.averageOrderValue);
    dto.categoryBreakdown = report.categoryBreakdown;
    dto.bestCategory = report.bestCategory;
    dto.bestCategorySales = Number(report.bestCategorySales);
    dto.growthPercentage = report.growthPercentage ? Number(report.growthPercentage) : null;
    dto.previousMonthSales = report.previousMonthSales ? Number(report.previousMonthSales) : null;
    dto.reportGeneratedAt = report.reportGeneratedAt;
    return dto;
  }

  /**
   * Format month name
   */
  private formatMonth(date: Date): string {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  }

  /**
   * Format date
   */
  private formatDate(date: Date): string {
    return date.toLocaleString('default', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }
}