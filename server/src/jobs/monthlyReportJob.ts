// src/jobs/monthlyReportJob.ts

import cron from 'node-cron';
import { ReportService } from '../services/report/ReportService';
import { EmailService } from '../services/email/EmailService';
import VendorSalesReport from '../db/models/VendorSalesReport';

export class MonthlyReportJob {
  private reportService: ReportService;
  private emailService: EmailService;

  constructor() {
    this.reportService = new ReportService();
    this.emailService = new EmailService();
  }

  public start(): void {
    cron.schedule('*/10 * * * * *', async () => {
      console.log('Monthly report job started at:', new Date().toLocaleString());
//'0 9 1 * *'
      try {
        await this.run();
        console.log('Monthly report job completed successfully');
      } catch (error: any) {
        console.error('Monthly report job failed:', error.message);
      }
    });

    console.log('Monthly report cron job scheduled to run every 10 seconds');
  }

  private async run(): Promise<void> {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const reportYear = month === 0 ? year - 1 : year;
    const reportMonth = month === 0 ? 12 : month;

    console.log(`Generating reports for ${reportMonth}/${reportYear}`);

    const generateResult = await this.reportService.generateReportsForAllVendors(
      reportYear,
      reportMonth
    );

    console.log(
      `Generated ${generateResult.success} out of ${generateResult.total} reports`
    );

    const pendingReports = await VendorSalesReport.findAll({
      where: {
        emailStatus: 'pending',
        reportMonth: new Date(reportYear, reportMonth - 1, 1),
      },
      include: ['vendor'],
    });

    console.log(`Pending emails: ${pendingReports.length}`);

    let sentCount = 0;
    let failCount = 0;

    for (const report of pendingReports) {
      try {
        await this.emailService.sendMonthlyReportEmail(report);
        sentCount++;
        console.log(`Email sent to vendor ${report.vendorId}`);
      } catch (error: any) {
        failCount++;
        console.log(
          `Failed to send email to vendor ${report.vendorId}: ${error.message}`
        );
      }
    }

    console.log(`
Job Summary
------------------------------
Reports Generated : ${generateResult.success}/${generateResult.total}
Emails Sent       : ${sentCount}
Failed            : ${failCount}
Report Period     : ${reportMonth}/${reportYear}
Completed At      : ${new Date().toLocaleString()}
`);
  }
}

// Start the cron job
const job = new MonthlyReportJob();
job.start();