import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Prisma } from '@prisma/client';
import { ZaloService } from '../notifications/zalo.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService, private zaloService: ZaloService) {}

  async create(data: any) {
    const { userId, ...bookingData } = data;
    const booking = await this.prisma.booking.create({
      data: {
        ...bookingData,
        status: BookingStatus.PENDING,
      },
      include: { requester: true }
    });
    
    // Gửi Zalo thông báo có phiếu mới cho Manager
    this.zaloService.sendZaloMessage('0909090909', 'ZNS_NEW_BOOKING', {
      user: booking.requester.name,
      destination: booking.destination,
      time: booking.departureTime
    });

    return booking;
  }

  async searchBookings(query: string) {
    if (!query || query.trim() === '') return [];
    
    return this.prisma.booking.findMany({
      where: {
        OR: [
          { requester: { name: { contains: query, mode: 'insensitive' } } },
          { destination: { contains: query, mode: 'insensitive' } },
          { assignments: { some: { driver: { user: { name: { contains: query, mode: 'insensitive' } } } } } }
        ]
      },
      include: {
        requester: { select: { name: true, department: true } },
        assignments: {
          include: { 
            driver: { include: { user: { select: { name: true } } } } 
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 8
    });
  }

  async findOne(id: number) {
    return this.prisma.booking.findUnique({
      where: { id },
      include: { requester: true }
    });
  }

  async updateBooking(id: number, userId: number, data: Partial<Prisma.BookingUncheckedUpdateInput>) {
    const booking = await this.prisma.booking.findUnique({ where: { id }, include: { requester: true } });
    if (!booking) throw new Error('Booking not found');
    
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    
    // Auth check: User is Admin, or User is the requester, or User is in the same department
    if (user.role !== 'ADMIN' && booking.requesterId !== userId && booking.requester?.department !== user.department) {
      throw new Error('Unauthorized: You can only edit bookings from your own department');
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new Error('Only PENDING bookings can be updated');
    }

    return this.prisma.booking.update({
      where: { id },
      data
    });
  }

  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { requesterId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        approval: true,
        assignments: {
          include: { vehicle: true, driver: { include: { user: true } } }
        }
      }
    });
  }

  async findPending(department?: string) {
    const where: any = { status: BookingStatus.PENDING };
    if (department) {
      where.requester = { department };
    }
    return this.prisma.booking.findMany({
      where,
      include: { requester: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async approveOrReject(id: number, approverId: number, action: 'APPROVED' | 'REJECTED', note?: string) {
    // Sử dụng transaction để vừa lưu lịch sử phê duyệt vừa cập nhật trạng thái phiếu
    const result = await this.prisma.$transaction(async (tx) => {
      const approval = await tx.approval.create({
        data: {
          bookingId: id,
          approverId,
          action,
          note,
        }
      });

      const updatedBooking = await tx.booking.update({
        where: { id },
        data: { status: action as BookingStatus },
        include: { requester: true }
      });

      return { approval, updatedBooking };
    });

    // Sau khi transaction thành công, gửi Zalo cho Nhân viên
    const statusText = action === 'APPROVED' ? 'ĐÃ DUYỆT' : 'TỪ CHỐI';
    this.zaloService.sendZaloMessage('0808080808', 'ZNS_BOOKING_RESULT', {
      bookingId: id,
      status: statusText,
      note: note || ''
    });

    return result;
  }

  async cancelBooking(id: number, userId: number, cancelReason?: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new Error('Booking not found');
    if (booking.requesterId !== userId && userId !== 2) throw new Error('Unauthorized'); // Cho phép Employee hoặc Dispatcher (ID=2)
    if (booking.status === BookingStatus.IN_PROGRESS || booking.status === BookingStatus.COMPLETED) {
      throw new Error('Cannot cancel a trip that is in progress or completed');
    }

    return this.prisma.booking.update({
      where: { id },
      data: { 
        status: BookingStatus.CANCELED,
        cancelReason
      }
    });
  }

  async getApprovalHistory(approverId: number, startDate?: string, endDate?: string) {
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter = { createdAt: {} };
      if (startDate) {
        (dateFilter as any).createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        // Cộng thêm 1 ngày vào endDate để lấy hết ngày đó
        const end = new Date(endDate);
        end.setDate(end.getDate() + 1);
        (dateFilter as any).createdAt.lt = end;
      }
    }

    return this.prisma.approval.findMany({
      where: {
        approverId,
        ...dateFilter
      },
      include: {
        booking: {
          include: { requester: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getHistoryBookings(userId: number, role: string, department: string, month?: number, year?: number) {
    const where: any = {};
    
    // Phân quyền và Lọc theo phòng ban
    if (role !== 'ADMIN') {
      // Nhân viên chỉ xem được phòng của mình
      where.requester = { department };
    } else if (department) {
      // Admin xem tất cả, hoặc lọc theo phòng cụ thể
      where.requester = { department };
    }

    // Lọc thời gian
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);
      where.createdAt = {
        gte: startDate,
        lte: endDate
      };
    } else if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31, 23, 59, 59, 999);
      where.createdAt = {
        gte: startDate,
        lte: endDate
      };
    }

    return this.prisma.booking.findMany({
      where,
      include: {
        requester: true,
        approval: {
          include: {
            approver: true
          }
        },
        assignments: {
          include: {
            vehicle: true,
            driver: {
              include: { user: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
