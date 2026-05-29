import { Controller, Get, Post, Body, Param, Patch, Query, Delete } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { VehicleStatus, Prisma } from '@prisma/client';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  findAll() {
    return this.vehiclesService.findAll();
  }

  @Get('available')
  findAvailable(@Query('startDate') startDate: string, @Query('endDate') endDate: string) {
    return this.vehiclesService.findAvailable(startDate, endDate);
  }

  @Post()
  create(@Body() data: Prisma.VehicleCreateInput) {
    return this.vehiclesService.create(data);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: VehicleStatus) {
    return this.vehiclesService.updateStatus(+id, status);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.vehiclesService.update(+id, data);
  }

  @Delete(':id')
  softDelete(@Param('id') id: string) {
    return this.vehiclesService.softDelete(+id);
  }
}
