import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats(month?: number, year?: number) {
    let dateFilter: any = undefined;
    if (year) {
      const startMonth = month ? month - 1 : 0;
      const endMonth = month ? month : 12; // Nếu chỉ có year, lấy đến hết tháng 12
      const startDate = new Date(year, startMonth, 1);
      const endDate = new Date(year, endMonth, 1);
      dateFilter = { gte: startDate, lt: endDate };
    }

    // 1. Overview KPIs
    const totalVehicles = await this.prisma.vehicle.count();
    const availableVehicles = await this.prisma.vehicle.count({ where: { status: 'AVAILABLE' } });
    
    const bookingWhere = dateFilter ? { createdAt: dateFilter } : {};
    const tripWhere = dateFilter ? { status: 'COMPLETED', createdAt: dateFilter } : { status: 'COMPLETED' };
    const expenseWhere = dateFilter ? { createdAt: dateFilter } : {};

    const totalBookings = await this.prisma.booking.count({ where: bookingWhere });
    const completedTrips = await this.prisma.trip.count({ where: tripWhere });
    
    // Tổng chi phí vận hành (từ bảng Expense)
    const expensesAgg = await this.prisma.expense.aggregate({
      _sum: { amount: true },
      where: expenseWhere
    });
    const totalCost = expensesAgg._sum.amount || 0;

    // 2. Phân bổ đặt xe theo phòng ban (Booking by Department)
    // Cần join bảng booking với user để lấy department
    const bookings = await this.prisma.booking.findMany({
      where: bookingWhere,
      include: { requester: true }
    });
    
    const deptCount: Record<string, number> = {};
    const statusCount: Record<string, number> = {};
    
    bookings.forEach(b => {
      // Đếm theo phòng ban (ưu tiên department được set trực tiếp trên Booking)
      const dept = b.department || b.requester?.department || 'Khác';
      deptCount[dept] = (deptCount[dept] || 0) + 1;
      
      // Đếm theo trạng thái
      statusCount[b.status] = (statusCount[b.status] || 0) + 1;
    });

    const bookingsByDept = Object.entries(deptCount).map(([name, value]) => ({ name, value }));
    const bookingsByStatus = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

    // 3. Chi phí theo loại (Expenses by Type)
    const expenses = await this.prisma.expense.groupBy({
      by: ['type'],
      _sum: { amount: true },
      where: expenseWhere
    });
    const costsByType = expenses.map(e => ({
      type: e.type,
      amount: e._sum.amount || 0
    }));

    // 4. Hiệu suất tài xế (Top Drivers by number of trips)
    // Join trips -> assignment -> driver -> user
    const completedTripsData = await this.prisma.trip.findMany({
      where: tripWhere,
      include: {
        assignment: {
          include: {
            driver: {
              include: { user: true }
            }
          }
        }
      }
    });

    const driverStats: Record<number, { name: string; trips: number; km: number }> = {};
    completedTripsData.forEach(t => {
      if (!t.assignment?.driver?.user) return;
      const dId = t.assignment.driver.id;
      if (!driverStats[dId]) {
        driverStats[dId] = {
          name: t.assignment.driver.user.name,
          trips: 0,
          km: 0
        };
      }
      driverStats[dId].trips += 1;
      const dist = (t.odometerEnd || 0) - (t.odometerStart || 0);
      if (dist > 0) driverStats[dId].km += dist;
    });

    const topDrivers = Object.values(driverStats)
      .sort((a, b) => b.trips - a.trips)
      .slice(0, 5);

    return {
      overview: {
        totalVehicles,
        availableVehicles,
        totalBookings,
        completedTrips,
        totalCost
      },
      bookingsByDept,
      bookingsByStatus,
      costsByType,
      topDrivers
    };
  }

  async exportExcel(month?: number, year?: number) {
    let dateFilter: any = undefined;
    if (year) {
      const startMonth = month ? month - 1 : 0;
      const endMonth = month ? month : 12;
      const startDate = new Date(year, startMonth, 1);
      const endDate = new Date(year, endMonth, 1);
      dateFilter = { gte: startDate, lt: endDate };
    }

    const bookingWhere = dateFilter ? { createdAt: dateFilter } : {};
    const tripWhere = dateFilter ? { status: 'COMPLETED', createdAt: dateFilter } : { status: 'COMPLETED' };
    const expenseWhere = dateFilter ? { createdAt: dateFilter } : {};

    // Query data
    const bookings = await this.prisma.booking.findMany({
      where: bookingWhere,
      include: { requester: true, assignments: { include: { vehicle: true, driver: { include: { user: true } }, trip: { include: { expenses: true } } } } },
      orderBy: { createdAt: 'desc' }
    });

    const trips = await this.prisma.trip.findMany({
      where: tripWhere,
      include: {
        assignment: {
          include: {
            booking: { include: { requester: true } },
            vehicle: true,
            driver: { include: { user: true } }
          }
        },
        expenses: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const expenses = await this.prisma.expense.findMany({
      where: expenseWhere,
      include: {
        trip: {
          include: {
            assignment: {
              include: { vehicle: true, driver: { include: { user: true } } }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'VICEM Vehicle Management';
    workbook.created = new Date();

    // ===== Sheet 1: Tổng quan =====
    const overviewSheet = workbook.addWorksheet('Tổng quan');
    const periodLabel = month && year ? `Tháng ${month}/${year}` : year ? `Năm ${year}` : 'Toàn bộ';

    overviewSheet.addRow(['BÁO CÁO TỔNG QUAN QUẢN LÝ XE']);
    overviewSheet.addRow([`Kỳ báo cáo: ${periodLabel}`]);
    overviewSheet.addRow([]);

    overviewSheet.addRow(['Chỉ tiêu', 'Giá trị']);
    overviewSheet.addRow(['Tổng số booking', bookings.length]);
    overviewSheet.addRow(['Tổng số chuyến đi hoàn thành', trips.length]);
    
    const totalExpenseAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
    overviewSheet.addRow(['Tổng chi phí (VNĐ)', totalExpenseAmount]);
    
    const totalKm = trips.reduce((sum, t) => {
      const dist = (t.odometerEnd || 0) - (t.odometerStart || 0);
      return sum + (dist > 0 ? dist : 0);
    }, 0);
    overviewSheet.addRow(['Tổng km đã đi', totalKm]);

    overviewSheet.addRow([]);
    overviewSheet.addRow(['CHI PHÍ THEO LOẠI']);
    overviewSheet.addRow(['Loại chi phí', 'Số tiền (VNĐ)']);
    
    const expenseByType: Record<string, number> = {};
    expenses.forEach(e => {
      expenseByType[e.type] = (expenseByType[e.type] || 0) + e.amount;
    });
    Object.entries(expenseByType).forEach(([type, amount]) => {
      overviewSheet.addRow([type, amount]);
    });

    // Style header
    overviewSheet.getRow(1).font = { bold: true, size: 14 };
    overviewSheet.getRow(4).font = { bold: true };
    overviewSheet.getColumn(1).width = 35;
    overviewSheet.getColumn(2).width = 20;

    // ===== Sheet 2: Chi tiết chuyến đi =====
    const tripsSheet = workbook.addWorksheet('Chi tiết chuyến đi');
    tripsSheet.addRow([
      'STT', 'Ngày', 'Người yêu cầu', 'Phòng ban', 'Điểm đón', 'Điểm đến',
      'Xe (BSX)', 'Tài xế', 'Km bắt đầu', 'Km kết thúc', 'Tổng km', 'Trạng thái'
    ]);
    tripsSheet.getRow(1).font = { bold: true };

    trips.forEach((trip, index) => {
      const booking = trip.assignment?.booking;
      const vehicle = trip.assignment?.vehicle;
      const driver = trip.assignment?.driver;
      const km = (trip.odometerEnd || 0) - (trip.odometerStart || 0);

      tripsSheet.addRow([
        index + 1,
        trip.startTime ? trip.startTime.toLocaleDateString('vi-VN') : '',
        booking?.requester?.name || '',
        booking?.department || booking?.requester?.department || '',
        booking?.pickupLocation || '',
        booking?.destination || '',
        vehicle?.plateNumber || '',
        driver?.user?.name || '',
        trip.odometerStart || 0,
        trip.odometerEnd || 0,
        km > 0 ? km : 0,
        trip.status
      ]);
    });

    // Auto-width for trip sheet columns
    tripsSheet.columns.forEach((column: Partial<ExcelJS.Column>) => {
      column.width = 18;
    });
    tripsSheet.getColumn(1).width = 6;

    // ===== Sheet 3: Chi phí =====
    const expensesSheet = workbook.addWorksheet('Chi phí');
    expensesSheet.addRow([
      'STT', 'Ngày', 'Xe (BSX)', 'Tài xế', 'Loại chi phí', 'Số tiền (VNĐ)', 'Ghi chú'
    ]);
    expensesSheet.getRow(1).font = { bold: true };

    expenses.forEach((expense, index) => {
      const vehicle = expense.trip?.assignment?.vehicle;
      const driver = expense.trip?.assignment?.driver;

      expensesSheet.addRow([
        index + 1,
        expense.createdAt.toLocaleDateString('vi-VN'),
        vehicle?.plateNumber || '',
        driver?.user?.name || '',
        expense.type,
        expense.amount,
        expense.note || ''
      ]);
    });

    expensesSheet.columns.forEach((column: Partial<ExcelJS.Column>) => {
      column.width = 18;
    });
    expensesSheet.getColumn(1).width = 6;
    expensesSheet.getColumn(7).width = 30;

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }
}
