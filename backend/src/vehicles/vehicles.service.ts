import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VehicleStatus, Prisma } from '@prisma/client';

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.vehicle.findMany({
      where: { isDeleted: false },
      include: {
        documents: true,
      }
    });
  }

  async findAvailable(startDate: string, endDate: string) {
    // Trong MVP đơn giản: Lọc xe có status là AVAILABLE
    return this.prisma.vehicle.findMany({
      where: {
        status: VehicleStatus.AVAILABLE,
        isDeleted: false,
      },
    });
  }

  async create(data: Prisma.VehicleCreateInput) {
    return this.prisma.vehicle.create({
      data,
    });
  }

  async updateStatus(id: number, status: VehicleStatus) {
    return this.prisma.vehicle.update({
      where: { id },
      data: { status },
    });
  }

  async update(id: number, data: any) {
    const updateData: any = {};
    if (data.plateNumber) updateData.plateNumber = data.plateNumber;
    if (data.brand) updateData.brand = data.brand;
    if (data.model) updateData.model = data.model;
    if (data.type) updateData.type = data.type;
    if (data.capacity) updateData.capacity = Number(data.capacity);
    if (data.fuelRate) updateData.fuelRate = Number(data.fuelRate);
    if (data.requiredLicense) updateData.requiredLicense = data.requiredLicense;
    if (data.image !== undefined) updateData.image = data.image;

    return this.prisma.vehicle.update({
      where: { id },
      data: updateData,
    });
  }

  async softDelete(id: number) {
    return this.prisma.vehicle.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }
}
