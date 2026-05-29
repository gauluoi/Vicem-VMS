import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { Prisma } from '@prisma/client';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Body() data: Prisma.BookingUncheckedCreateInput) {
    // TODO: requesterId nên được lấy từ JWT Token của user hiện tại
    return this.bookingsService.create(data);
  }

  @Get('search')
  searchBookings(@Query('q') query: string) {
    return this.bookingsService.searchBookings(query);
  }

  @Get('my-bookings')
  findMyBookings(@Query('userId') userId: string) {
    return this.bookingsService.findMyBookings(+userId);
  }

  @Get('approvals-history')
  getApprovalHistory(
    @Query('approverId') approverId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.bookingsService.getApprovalHistory(+approverId, startDate, endDate);
  }

  @Get('history')
  getHistoryBookings(
    @Query('userId') userId: string,
    @Query('role') role: string,
    @Query('department') department: string,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    return this.bookingsService.getHistoryBookings(+userId, role, department, month ? +month : undefined, year ? +year : undefined);
  }

  @Get('pending')
  findPending(@Query('department') department?: string) {
    return this.bookingsService.findPending(department);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    if (isNaN(+id)) return null;
    return this.bookingsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    const { userId, ...updateData } = body;
    return this.bookingsService.updateBooking(+id, userId, updateData);
  }

  @Patch(':id/approve')
  approveOrReject(
    @Param('id') id: string,
    @Body('approverId') approverId: number,
    @Body('action') action: 'APPROVED' | 'REJECTED',
    @Body('note') note?: string,
  ) {
    return this.bookingsService.approveOrReject(+id, approverId, action, note);
  }

  @Patch(':id/cancel')
  cancelBooking(
    @Param('id') id: string, 
    @Body('userId') userId: number,
    @Body('cancelReason') cancelReason: string
  ) {
    return this.bookingsService.cancelBooking(+id, userId, cancelReason);
  }
}
