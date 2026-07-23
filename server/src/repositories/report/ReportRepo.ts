// src/repositories/report/ReportRepo.ts
import { BaseRepo } from "../BaseRepo";
import VendorSalesReport from "../../db/models/VendorSalesReport";
import { Transaction, Op } from "sequelize";

export class ReportRepo extends BaseRepo<VendorSalesReport> {
  constructor() {
    super(VendorSalesReport);
  }

  async findByVendorId(vendorId: number): Promise<VendorSalesReport[]> {
    return this.model.findAll({
      where: { vendorId },
      order: [['reportMonth', 'DESC']] 
    });
  }

  async findByVendorAndPeriod(
    vendorId: number,
    reportMonth: Date 
  ): Promise<VendorSalesReport | null> {
    return this.model.findOne({
      where: {
        vendorId,
        reportMonth 
      }
    });
  }

  async findByVendorAndDateRange(
    vendorId: number,
    fromDate: Date,
    toDate: Date
  ): Promise<VendorSalesReport[]> {
    return this.model.findAll({
      where: {
        vendorId,
        reportMonth: { 
          [Op.between]: [fromDate, toDate]
        }
      },
      order: [['reportMonth', 'ASC']] 
    });
  }

  async findByVendorAndMonth(
    vendorId: number,
    year: number,
    month: number
  ): Promise<VendorSalesReport | null> {
    const startDate = new Date(year, month - 1, 1);
    return this.model.findOne({
      where: {
        vendorId,
        reportMonth: startDate 
      }
    });
  }

  async findLatestByVendor(vendorId: number): Promise<VendorSalesReport | null> {
    return this.model.findOne({
      where: { vendorId },
      order: [['reportMonth', 'DESC']] 
    });
  }

  async updateEmailStatus(
    id: number,
    status: 'pending' | 'sent' | 'failed',
    transaction?: Transaction
  ): Promise<void> {
    await this.model.update(
      { 
        emailStatus: status,
        emailSentAt: status === 'sent' ? new Date() : null
      },
      { where: { id }, transaction }
    );
  }

  async findPendingEmailReports(): Promise<VendorSalesReport[]> {
    return this.model.findAll({
      where: {
        emailStatus: 'pending'
      },
      include: ['vendor'],
      order: [['reportMonth', 'ASC']] 
    });
  }

  async findFailedEmailReports(): Promise<VendorSalesReport[]> {
    return this.model.findAll({
      where: {
        emailStatus: 'failed'
      },
      include: ['vendor'],
      order: [['reportMonth', 'ASC']] 
    });
  }

  async deleteByVendorId(vendorId: number, transaction?: Transaction): Promise<number> {
    return this.model.destroy({
      where: { vendorId },
      transaction
    });
  }

  async getVendorReportSummary(
    vendorId: number,
    fromDate: Date,
    toDate: Date
  ): Promise<{
    totalSales: number;
    totalOrders: number;
    averageOrderValue: number;
    reportCount: number;
  }> {
    const reports = await this.findByVendorAndDateRange(vendorId, fromDate, toDate);
    
    if (reports.length === 0) {
      return {
        totalSales: 0,
        totalOrders: 0,
        averageOrderValue: 0,
        reportCount: 0
      };
    }

    const totalSales = reports.reduce((sum, r) => sum + Number(r.totalSales), 0);
    const totalOrders = reports.reduce((sum, r) => sum + r.totalOrders, 0);

    return {
      totalSales,
      totalOrders,
      averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0,
      reportCount: reports.length
    };
  }
}