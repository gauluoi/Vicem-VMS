import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ZaloService {
  private readonly logger = new Logger(ZaloService.name);

  async sendZaloMessage(phone: string, templateId: string, templateData: any) {
    // MOCK: Giả lập việc gọi API Zalo OA ZNS
    this.logger.log(`[MOCK ZALO API] Đang gửi tin nhắn ZNS đến SĐT: ${phone}`);
    this.logger.log(`[MOCK ZALO API] Template: ${templateId}`);
    this.logger.log(`[MOCK ZALO API] Payload: ${JSON.stringify(templateData, null, 2)}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    this.logger.log(`[MOCK ZALO API] ✅ Gửi tin nhắn Zalo thành công!`);
    return { success: true, message: 'Message sent via Zalo mock' };
  }
}
