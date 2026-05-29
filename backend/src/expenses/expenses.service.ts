import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ExpensesService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ExpenseUncheckedCreateInput) {
    return this.prisma.expense.create({
      data,
    });
  }

  async findByTrip(tripId: number) {
    return this.prisma.expense.findMany({
      where: { tripId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getExpenseReport(month: number, year: number) {
    // Analytics cơ bản: Thống kê tổng tiền theo loại chi phí
    return this.prisma.expense.groupBy({
      by: ['type'],
      _sum: { amount: true },
      where: {
        createdAt: {
          gte: new Date(year, month - 1, 1),
          lt: new Date(year, month, 1)
        }
      }
    });
  }
}
