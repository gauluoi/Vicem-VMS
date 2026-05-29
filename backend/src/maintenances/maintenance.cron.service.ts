import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { VehicleStatus } from '@prisma/client';

@Injectable()
export class MaintenanceCronService {
  private readonly logger = new Logger(MaintenanceCronService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Chạy vào 7h sáng mỗi ngày (Cho MVP có thể đổi thành CronExpression.EVERY_MINUTE để test)
  @Cron(CronExpression.EVERY_DAY_AT_7AM)
  async checkVehicleMaintenance() {
    this.logger.log('Bắt đầu chạy Cronjob quét hạn bảo dưỡng xe...');
    
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    // 1. Quét xe có giấy tờ sắp hết hạn trong 7 ngày tới
    const expiringDocs = await this.prisma.vehicleDocument.findMany({
      where: {
        expiryDate: {
          lte: sevenDaysFromNow,
          gte: new Date(), // chưa quá hạn hẳn
        }
      },
      include: { vehicle: true }
    });

    for (const doc of expiringDocs) {
      if (doc.vehicle.status !== VehicleStatus.MAINTENANCE) {
        this.logger.warn(`CẢNH BÁO: Xe ${doc.vehicle.plateNumber} sắp hết hạn ${doc.type} vào ${doc.expiryDate.toISOString()}`);
        
        // Cập nhật trạng thái xe thành MAINTENANCE (cần bảo dưỡng)
        await this.prisma.vehicle.update({
          where: { id: doc.vehicleId },
          data: { status: VehicleStatus.MAINTENANCE }
        });

        // TODO: Gắn luồng gửi Zalo nhắc nhở Admin ở đây
      }
    }
    
    this.logger.log(`Cronjob quét bảo dưỡng hoàn tất. Số lượng cảnh báo: ${expiringDocs.length}.`);
  }
}
