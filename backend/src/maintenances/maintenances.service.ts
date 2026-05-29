import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MaintenancesService {
  constructor(private prisma: PrismaService) {}

  // Tạo lịch bảo dưỡng
  async create(data: {
    vehicleId: number;
    type: string;
    scheduledDate?: string;
    completedDate?: string;
    cost?: number;
    description?: string;
  }) {
    return this.prisma.maintenance.create({
      data: {
        vehicleId: data.vehicleId,
        type: data.type,
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
        completedDate: data.completedDate ? new Date(data.completedDate) : null,
        cost: data.cost,
        description: data.description
      }
    });
  }

  // Lấy danh sách bảo dưỡng
  async findAll() {
    return this.prisma.maintenance.findMany({
      where: { isDeleted: false },
      include: { vehicle: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Lấy lịch sử bảo dưỡng theo xe
  async findByVehicle(vehicleId: number) {
    return this.prisma.maintenance.findMany({
      where: { vehicleId, isDeleted: false },
      orderBy: { scheduledDate: 'desc' }
    });
  }

  // Cập nhật bảo dưỡng (khi hoàn thành sửa chữa)
  async update(id: number, data: {
    completedDate?: string;
    cost?: number;
    description?: string;
  }) {
    return this.prisma.maintenance.update({
      where: { id },
      data: {
        completedDate: data.completedDate ? new Date(data.completedDate) : undefined,
        cost: data.cost,
        description: data.description
      }
    });
  }

  // Lấy xe sắp đến hạn bảo dưỡng (cảnh báo Dashboard)
  async getUpcomingMaintenance() {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    return this.prisma.maintenance.findMany({
      where: {
        isDeleted: false,
        completedDate: null,
        scheduledDate: {
          lte: thirtyDaysFromNow,
          gte: new Date()
        }
      },
      include: { vehicle: true },
      orderBy: { scheduledDate: 'asc' }
    });
  }

  // Lấy giấy tờ xe sắp hết hạn
  async getExpiringDocuments() {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    return this.prisma.vehicleDocument.findMany({
      where: {
        expiryDate: {
          lte: thirtyDaysFromNow
        }
      },
      include: { vehicle: true },
      orderBy: { expiryDate: 'asc' }
    });
  }

  async softDelete(id: number) {
    return this.prisma.maintenance.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }
}
