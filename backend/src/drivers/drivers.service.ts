import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class DriversService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.driver.findMany({
      where: {
        isDeleted: false,
        user: {
          role: 'DRIVER'
        }
      },
      include: {
        user: true,
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async create(data: any) {
    // Hash mật khẩu trước khi lưu
    const hashedPassword = await bcrypt.hash('123456', 10);

    // 1. Tạo User (Role = DRIVER)
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email || `tx${Date.now()}@vicem.vn`,
        phone: data.phone,
        staffCode: data.staffCode || null,
        passwordHash: hashedPassword,
        role: 'DRIVER',
        department: data.department || 'Phòng Tổ chức hành chánh'
      }
    });

    // 2. Tạo Driver Profile
    return this.prisma.driver.create({
      data: {
        userId: user.id,
        licenseNumber: data.licenseNumber,
        licenseClass: data.licenseClass,
        licenseExpiry: new Date(data.licenseExpiry),
        licenseImage: data.licenseImage || null,
        experienceYear: data.experienceYear ? Number(data.experienceYear) : null
      },
      include: {
        user: true
      }
    });
  }

  async update(id: number, data: any) {
    const driver = await this.prisma.driver.findUnique({ where: { id } });
    if (!driver) throw new Error('Driver not found');

    // 1. Cập nhật User nếu có đổi tên/sđt
    await this.prisma.user.update({
      where: { id: driver.userId },
      data: {
        name: data.name,
        phone: data.phone,
        staffCode: data.staffCode !== undefined ? data.staffCode : undefined,
        department: data.department !== undefined ? data.department : undefined
      }
    });

    // 2. Cập nhật Driver
    const driverUpdateData: any = {};
    if (data.licenseNumber) driverUpdateData.licenseNumber = data.licenseNumber;
    if (data.licenseClass) driverUpdateData.licenseClass = data.licenseClass;
    if (data.licenseExpiry) driverUpdateData.licenseExpiry = new Date(data.licenseExpiry);
    if (data.licenseImage !== undefined) driverUpdateData.licenseImage = data.licenseImage;
    if (data.experienceYear) driverUpdateData.experienceYear = Number(data.experienceYear);

    return this.prisma.driver.update({
      where: { id },
      data: driverUpdateData,
      include: {
        user: true
      }
    });
  }

  async softDelete(id: number) {
    return this.prisma.driver.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
  }
}
