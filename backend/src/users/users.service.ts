import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true, email: true, name: true, phone: true, staffCode: true,
        department: true, role: true, createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async create(data: { email: string; password: string; name: string; phone?: string; department?: string; role?: string; staffCode?: string }) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        phone: data.phone,
        staffCode: data.staffCode,
        department: data.department,
        role: (data.role as any) || 'EMPLOYEE'
      },
      select: { id: true, email: true, name: true, role: true, department: true, staffCode: true }
    });

    if (user.role === 'DRIVER') {
      await this.prisma.driver.create({
        data: {
          userId: user.id,
          licenseNumber: 'PENDING',
          licenseClass: 'B2',
          licenseExpiry: new Date(new Date().setFullYear(new Date().getFullYear() + 5))
        }
      });
    }

    return user;
  }

  async update(id: number, data: { email?: string; name?: string; phone?: string; department?: string; role?: string; staffCode?: string; password?: string }) {
    const updateData: any = { ...data };
    delete updateData.password;
    if (data.password) {
      updateData.passwordHash = await bcrypt.hash(data.password, 10);
    }
    if (data.role) updateData.role = data.role;
    
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, email: true, name: true, role: true, department: true, staffCode: true, phone: true }
    });

    if (data.role === 'DRIVER') {
      const existingDriver = await this.prisma.driver.findUnique({ where: { userId: id } });
      if (!existingDriver) {
        await this.prisma.driver.create({
          data: {
            userId: id,
            licenseNumber: 'PENDING',
            licenseClass: 'B2',
            licenseExpiry: new Date(new Date().setFullYear(new Date().getFullYear() + 5))
          }
        });
      }
    }

    return updatedUser;
  }

  async delete(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }
}
