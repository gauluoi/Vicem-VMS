import { Controller, Get, Query, Res } from '@nestjs/common';
import { ReportsService } from './reports.service';
import type { Response } from 'express';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboardStats(@Query('month') month?: string, @Query('year') year?: string) {
    return this.reportsService.getDashboardStats(
      month ? parseInt(month) : undefined, 
      year ? parseInt(year) : undefined
    );
  }

  @Get('export-excel')
  async exportExcel(
    @Res() res: Response,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    const buffer = await this.reportsService.exportExcel(
      month ? parseInt(month) : undefined,
      year ? parseInt(year) : undefined,
    );

    const filename = month && year
      ? `BaoCao_T${month}_${year}.xlsx`
      : year
      ? `BaoCao_${year}.xlsx`
      : `BaoCao_TongHop.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.send(buffer);
  }
}
