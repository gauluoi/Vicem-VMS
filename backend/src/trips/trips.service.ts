import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService) {}

  // Lấy danh sách chuyến của tài xế (theo driver userId)
  async getDriverTrips(driverUserId: number) {
    const driver = await this.prisma.driver.findFirst({
      where: { userId: driverUserId }
    });
    if (!driver) return [];

    return this.prisma.assignment.findMany({
      where: { driverId: driver.id },
      include: {
        booking: { include: { requester: true } },
        vehicle: true,
        driver: { include: { user: true } },
        trip: { include: { expenses: true } }
      },
      orderBy: { booking: { departureTime: 'asc' } }
    });
  }

  // Bắt đầu chuyến
  async startTrip(assignmentId: number, odometerStart: number) {
    const trip = await this.prisma.trip.upsert({
      where: { assignmentId },
      create: {
        assignmentId,
        odometerStart,
        startTime: new Date(),
        status: 'IN_PROGRESS'
      },
      update: {
        odometerStart,
        startTime: new Date(),
        status: 'IN_PROGRESS'
      }
    });

    // Cập nhật trạng thái booking
    const assignment = await this.prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (assignment) {
      await this.prisma.booking.update({
        where: { id: assignment.bookingId },
        data: { status: 'IN_PROGRESS' }
      });
      // Chuyển xe sang ON_TRIP
      await this.prisma.vehicle.update({
        where: { id: assignment.vehicleId },
        data: { status: 'ON_TRIP' }
      });
    }

    return trip;
  }

  // Kết thúc chuyến
  async endTrip(assignmentId: number, odometerEnd: number) {
    const trip = await this.prisma.trip.update({
      where: { assignmentId },
      data: {
        odometerEnd,
        endTime: new Date(),
        status: 'COMPLETED'
      }
    });

    const assignment = await this.prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (assignment) {
      await this.prisma.booking.update({
        where: { id: assignment.bookingId },
        data: { status: 'COMPLETED' }
      });
      // Cập nhật ODO xe và trả xe về trạng thái AVAILABLE
      await this.prisma.vehicle.update({
        where: { id: assignment.vehicleId },
        data: {
          status: 'AVAILABLE',
          odometer: odometerEnd
        }
      });
    }

    return trip;
  }

  // Thêm chi phí cho chuyến
  async addExpense(tripId: number, data: { type: string; amount: number; note?: string; receiptImage?: string }) {
    return this.prisma.expense.create({
      data: {
        tripId,
        type: data.type as any,
        amount: data.amount,
        note: data.note,
        receiptImage: data.receiptImage
      }
    });
  }

  // Dashboard stats
  async getDashboardStats() {
    const [totalVehicles, availableVehicles, onTripVehicles, maintenanceVehicles,
           totalDrivers, totalBookings, pendingBookings, todayTrips] = await Promise.all([
      this.prisma.vehicle.count(),
      this.prisma.vehicle.count({ where: { status: 'AVAILABLE' } }),
      this.prisma.vehicle.count({ where: { status: 'ON_TRIP' } }),
      this.prisma.vehicle.count({ where: { status: 'MAINTENANCE' } }),
      this.prisma.driver.count(),
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: 'PENDING' } }),
      this.prisma.booking.count({
        where: {
          status: { in: ['ASSIGNED', 'IN_PROGRESS'] },
          departureTime: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999))
          }
        }
      })
    ]);

    const recentBookings = await this.prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { requester: true }
    });

    return {
      totalVehicles,
      availableVehicles,
      onTripVehicles,
      maintenanceVehicles,
      totalDrivers,
      totalBookings,
      pendingBookings,
      todayTrips,
      recentBookings
    };
  }
}
