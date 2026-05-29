import { Controller, Get, Post, Patch, Body, Param, Delete } from '@nestjs/common';
import { DriversService } from './drivers.service';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  findAll() {
    return this.driversService.findAll();
  }

  @Post()
  create(@Body() data: any) {
    return this.driversService.create(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.driversService.update(+id, data);
  }

  @Delete(':id')
  softDelete(@Param('id') id: string) {
    return this.driversService.softDelete(+id);
  }
}
