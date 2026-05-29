import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DispatchService {
  constructor(private prisma: PrismaService) {}

  async getBookings() {
    return this.prisma.booking.findMany({
      where: {
        status: {
          in: ['APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'CANCELED']
        }
      },
      include: {
        requester: true,
        assignments: {
          include: {
            vehicle: true,
            driver: {
              include: { user: true }
            }
          }
        }
      },
      orderBy: { departureTime: 'asc' }
    });
  }

  async getResources(bookingId?: number) {
    let busyVehicleIds: number[] = [];
    let busyDriverIds: number[] = [];

    if (bookingId) {
      const targetBooking = await this.prisma.booking.findUnique({ 
        where: { id: bookingId },
        include: { assignments: true }
      });
      
      if (targetBooking) {
        // Loại trừ các xe/tài xế đã phân bổ cho CHÍNH chuyến đi này (tránh chọn trùng)
        targetBooking.assignments.forEach(a => {
          busyVehicleIds.push(a.vehicleId);
          busyDriverIds.push(a.driverId);
        });

        // Tìm các chuyến đi khác đang hoạt động
        const activeBookings = await this.prisma.booking.findMany({
          where: { 
            status: { in: ['ASSIGNED', 'IN_PROGRESS'] }, 
            id: { not: bookingId } 
          },
          include: { assignments: true }
        });

        const targetStart = targetBooking.departureTime.getTime();
        const targetEnd = targetBooking.returnTime ? targetBooking.returnTime.getTime() : targetStart + 4 * 60 * 60 * 1000;

        activeBookings.forEach(b => {
          const bStart = b.departureTime.getTime();
          const bEnd = b.returnTime ? b.returnTime.getTime() : bStart + 4 * 60 * 60 * 1000;

          if (targetStart < bEnd && bStart < targetEnd) {
            b.assignments.forEach(a => {
              busyVehicleIds.push(a.vehicleId);
              busyDriverIds.push(a.driverId);
            });
          }
        });

        // Check DriverSchedule (chỉ lịch ĐÃ DUYỆT mới chặn phân bổ)
        const scheduleDriverBusy = await this.prisma.driverSchedule.findMany({
          where: {
            status: 'APPROVED',
            startDate: { lte: new Date(targetEnd) },
            endDate: { gte: new Date(targetStart) }
          },
          select: { driverId: true, vehicleId: true, type: true }
        });
        scheduleDriverBusy.forEach(s => {
          busyDriverIds.push(s.driverId);
          if (s.type === 'MAINTENANCE' && s.vehicleId) {
            busyVehicleIds.push(s.vehicleId);
          }
        });
      }
    }

    const vehicles = await this.prisma.vehicle.findMany({
      where: { 
        status: 'AVAILABLE',
        isDeleted: false,
        id: { notIn: busyVehicleIds }
      }
    });
    
    const drivers = await this.prisma.driver.findMany({
      where: { 
        isDeleted: false,
        user: { role: 'DRIVER' },
        id: { notIn: busyDriverIds }
      },
      include: { user: true }
    });

    return { vehicles, drivers };
  }

  async assign(id: number, vehicleId: number, driverId: number) {
    // Hardcode assignedById = 1 (Giả lập Dispatcher hiện tại)
    return this.prisma.$transaction([
      this.prisma.assignment.create({
        data: { bookingId: id, vehicleId, driverId, assignedById: 1 }
      }),
      this.prisma.booking.update({
        where: { id },
        data: { status: 'ASSIGNED' }
      })
    ]);
  }

  async cancel(id: number, cancelReason: string) {
    return this.prisma.booking.update({
      where: { id },
      data: {
        status: 'CANCELED',
        cancelReason
      }
    });
  }

  async removeAssignment(assignmentId: number) {
    return this.prisma.assignment.delete({
      where: { id: assignmentId }
    });
  }
}
