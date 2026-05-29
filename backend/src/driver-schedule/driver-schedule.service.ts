import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DriverScheduleService {
  constructor(private prisma: PrismaService) {}

  // Lấy danh sách lịch nghỉ/bảo dưỡng theo driverId (có lọc tháng/năm)
  async findByDriver(driverId: number, month?: number, year?: number) {
    const where: any = { driverId };
    if (year) {
      const startOfPeriod = month
        ? new Date(year, month - 1, 1)
        : new Date(year, 0, 1);
      const endOfPeriod = month
        ? new Date(year, month, 0, 23, 59, 59)
        : new Date(year, 11, 31, 23, 59, 59);
      where.OR = [
        { startDate: { gte: startOfPeriod, lte: endOfPeriod } },
        { endDate: { gte: startOfPeriod, lte: endOfPeriod } },
        { AND: [{ startDate: { lte: startOfPeriod } }, { endDate: { gte: endOfPeriod } }] }
      ];
    }
    const schedules = await this.prisma.driverSchedule.findMany({
      where,
      include: { vehicle: true, driver: { include: { user: true } }, approvedBy: true },
      orderBy: { startDate: 'desc' }
    });
    return this.attachConflicts(schedules);
  }

  // Lấy tất cả lịch nghỉ/bảo dưỡng (cho Admin/Dispatcher xem)
  async findAll(month?: number, year?: number) {
    const where: any = {};
    if (year) {
      const startOfPeriod = month
        ? new Date(year, month - 1, 1)
        : new Date(year, 0, 1);
      const endOfPeriod = month
        ? new Date(year, month, 0, 23, 59, 59)
        : new Date(year, 11, 31, 23, 59, 59);
      where.OR = [
        { startDate: { gte: startOfPeriod, lte: endOfPeriod } },
        { endDate: { gte: startOfPeriod, lte: endOfPeriod } },
        { AND: [{ startDate: { lte: startOfPeriod } }, { endDate: { gte: endOfPeriod } }] }
      ];
    }
    const schedules = await this.prisma.driverSchedule.findMany({
      where,
      include: { vehicle: true, driver: { include: { user: true } }, approvedBy: true },
      orderBy: { startDate: 'desc' }
    });
    return this.attachConflicts(schedules);
  }

  // Tạo lịch nghỉ/bảo dưỡng (trạng thái PENDING)
  async create(data: {
    driverId: number;
    type: 'LEAVE' | 'MAINTENANCE';
    startDate: string;
    endDate: string;
    reason?: string;
    vehicleId?: number;
  }) {
    return this.prisma.driverSchedule.create({
      data: {
        driverId: data.driverId,
        type: data.type,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        reason: data.reason,
        vehicleId: data.vehicleId || null,
        status: 'PENDING',
      },
      include: { vehicle: true, driver: { include: { user: true } }, approvedBy: true }
    });
  }

  // Phê duyệt lịch nghỉ
  async approve(id: number, approvedById: number) {
    return this.prisma.driverSchedule.update({
      where: { id },
      data: { status: 'APPROVED', approvedById, rejectReason: null },
      include: { vehicle: true, driver: { include: { user: true } }, approvedBy: true }
    });
  }

  // Từ chối lịch nghỉ (kèm lý do)
  async reject(id: number, approvedById: number, rejectReason: string) {
    if (!rejectReason?.trim()) {
      throw new BadRequestException('Phải nêu lý do từ chối');
    }
    return this.prisma.driverSchedule.update({
      where: { id },
      data: { status: 'REJECTED', approvedById, rejectReason },
      include: { vehicle: true, driver: { include: { user: true } }, approvedBy: true }
    });
  }

  // Xóa lịch nghỉ (chỉ cho phép khi chưa APPROVED)
  async delete(id: number) {
    const schedule = await this.prisma.driverSchedule.findUnique({ where: { id } });
    if (!schedule) throw new BadRequestException('Không tìm thấy lịch');
    if (schedule.status === 'APPROVED') {
      throw new BadRequestException('Không thể xóa lịch đã được phê duyệt');
    }
    return this.prisma.driverSchedule.delete({ where: { id } });
  }

  private async attachConflicts(schedules: any[]) {
    return Promise.all(schedules.map(async (schedule) => {
      const conflicts = await this.prisma.assignment.findMany({
        where: {
          driverId: schedule.driverId,
          booking: {
            status: { notIn: ['CANCELED', 'REJECTED'] },
            OR: [
              {
                returnTime: { not: null, gte: schedule.startDate },
                departureTime: { lte: schedule.endDate }
              },
              {
                returnTime: null,
                departureTime: { gte: schedule.startDate, lte: schedule.endDate }
              }
            ]
          }
        },
        include: { booking: true }
      });
      return { ...schedule, conflictingAssignments: conflicts };
    }));
  }
}
