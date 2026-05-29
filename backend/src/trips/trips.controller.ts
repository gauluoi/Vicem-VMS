import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { TripsService } from './trips.service';

@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  // Lấy danh sách chuyến của tài xế
  @Get('driver/:userId')
  getDriverTrips(@Param('userId') userId: string) {
    return this.tripsService.getDriverTrips(+userId);
  }

  // Bắt đầu chuyến
  @Patch(':assignmentId/start')
  startTrip(
    @Param('assignmentId') assignmentId: string,
    @Body('odometerStart') odometerStart: number
  ) {
    return this.tripsService.startTrip(+assignmentId, odometerStart);
  }

  // Kết thúc chuyến
  @Patch(':assignmentId/end')
  endTrip(
    @Param('assignmentId') assignmentId: string,
    @Body('odometerEnd') odometerEnd: number
  ) {
    return this.tripsService.endTrip(+assignmentId, odometerEnd);
  }

  // Thêm chi phí
  @Post(':tripId/expenses')
  addExpense(
    @Param('tripId') tripId: string,
    @Body() data: { type: string; amount: number; note?: string; receiptImage?: string }
  ) {
    return this.tripsService.addExpense(+tripId, data);
  }

  // Dashboard stats
  @Get('dashboard/stats')
  getDashboardStats() {
    return this.tripsService.getDashboardStats();
  }
}
