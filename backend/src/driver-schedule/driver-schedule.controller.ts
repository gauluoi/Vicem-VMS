import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { DriverScheduleService } from './driver-schedule.service';

@Controller('driver-schedule')
export class DriverScheduleController {
  constructor(private readonly service: DriverScheduleService) {}

  // GET /api/driver-schedule/all?month=5&year=2026 — Admin/Dispatcher xem tất cả
  @Get('all')
  findAll(@Query('month') month?: string, @Query('year') year?: string) {
    return this.service.findAll(month ? +month : undefined, year ? +year : undefined);
  }

  // GET /api/driver-schedule/:driverId?month=5&year=2026
  @Get(':driverId')
  findByDriver(
    @Param('driverId') driverId: string,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    return this.service.findByDriver(+driverId, month ? +month : undefined, year ? +year : undefined);
  }

  // POST /api/driver-schedule — Tạo mới (PENDING)
  @Post()
  create(@Body() data: any) {
    return this.service.create(data);
  }

  // PATCH /api/driver-schedule/:id/approve — Phê duyệt
  @Patch(':id/approve')
  approve(@Param('id') id: string, @Body() body: { approvedById: number }) {
    return this.service.approve(+id, body.approvedById);
  }

  // PATCH /api/driver-schedule/:id/reject — Từ chối (kèm lý do)
  @Patch(':id/reject')
  reject(@Param('id') id: string, @Body() body: { approvedById: number; rejectReason: string }) {
    return this.service.reject(+id, body.approvedById, body.rejectReason);
  }

  // DELETE /api/driver-schedule/:id — Xóa (chỉ khi chưa APPROVED)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(+id);
  }
}
