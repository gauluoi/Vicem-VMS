import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { Prisma } from '@prisma/client';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  create(@Body() data: Prisma.ExpenseUncheckedCreateInput) {
    return this.expensesService.create(data);
  }

  @Get('trip/:tripId')
  findByTrip(@Param('tripId') tripId: string) {
    return this.expensesService.findByTrip(+tripId);
  }

  @Get('report')
  getReport(@Query('month') month: string, @Query('year') year: string) {
    return this.expensesService.getExpenseReport(+month, +year);
  }
}
