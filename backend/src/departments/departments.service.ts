import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as XLSX from 'xlsx';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.department.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, code: true }
    });
  }

  async create(name: string, code?: string) {
    const existing = await this.prisma.department.findUnique({ where: { name } });
    if (existing) return { name, status: 'already_exists' };
    if (code) {
      const codeExists = await this.prisma.department.findUnique({ where: { code } });
      if (codeExists) throw new BadRequestException('Mã phòng ban đã tồn tại');
    }
    const dept = await this.prisma.department.create({ data: { name, code: code || null } });
    return { name: dept.name, code: dept.code, status: 'created' };
  }

  // Đổi tên phòng ban — cập nhật cả user.department
  async update(oldName: string, newName: string, code?: string) {
    const dept = await this.prisma.department.findUnique({ where: { name: oldName } });
    if (!dept) throw new BadRequestException('Phòng ban không tồn tại');

    if (newName !== oldName) {
      const conflict = await this.prisma.department.findUnique({ where: { name: newName } });
      if (conflict) throw new BadRequestException('Tên phòng ban mới đã tồn tại');
    }

    if (code && code !== dept.code) {
      const codeConflict = await this.prisma.department.findUnique({ where: { code } });
      if (codeConflict) throw new BadRequestException('Mã phòng ban đã tồn tại');
    }

    // Cập nhật tên + code trong bảng Department
    await this.prisma.department.update({ where: { name: oldName }, data: { name: newName, code: code || null } });

    // Cập nhật tất cả user thuộc phòng ban cũ
    if (newName !== oldName) {
      await this.prisma.user.updateMany({
        where: { department: oldName },
        data: { department: newName }
      });
    }

    return { oldName, newName, code, status: 'updated' };
  }

  // Kiểm tra có bao nhiêu nhân viên trước khi xóa
  async checkEmployees(name: string) {
    const count = await this.prisma.user.count({ where: { department: name } });
    return { department: name, employeeCount: count };
  }

  // Xóa phòng ban — xóa cả department của user
  async delete(name: string) {
    const count = await this.prisma.user.count({ where: { department: name } });

    // Xóa department khỏi user (set null)
    if (count > 0) {
      await this.prisma.user.updateMany({
        where: { department: name },
        data: { department: null }
      });
      // Hạ role MANAGER → EMPLOYEE cho user thuộc phòng ban này
      await this.prisma.user.updateMany({
        where: { department: null, role: 'MANAGER' },
        data: { role: 'EMPLOYEE' }
      });
    }

    await this.prisma.department.delete({ where: { name } });
    return { name, status: 'deleted', affectedUsers: count };
  }

  parseExcel(buffer: Buffer): string[] {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet);

    const deptSet = new Set<string>();
    for (const row of rows) {
      const val = row['Phòng ban'] || row['PhongBan'] || row['Department'] || row['Đơn vị'] || row['Don vi'] || row['department'];
      if (val && typeof val === 'string' && val.trim()) {
        deptSet.add(val.trim());
      }
    }
    return Array.from(deptSet).sort();
  }

  async importDepartments(departments: string[]): Promise<{ imported: number; skipped: number }> {
    let imported = 0;
    let skipped = 0;
    for (const name of departments) {
      const existing = await this.prisma.department.findUnique({ where: { name } });
      if (existing) { skipped++; } else {
        await this.prisma.department.create({ data: { name } });
        imported++;
      }
    }
    return { imported, skipped };
  }

  async getEmployeesByDepartment(department: string) {
    return this.prisma.user.findMany({
      where: { department },
      select: { id: true, name: true, email: true, role: true, staffCode: true, department: true }
    });
  }

  async assignManager(userId: number, department: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: 'MANAGER', department }
    });
  }

  // Hủy quyền quản lý → trả về EMPLOYEE
  async revokeManager(userId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: 'EMPLOYEE' }
    });
  }
}
