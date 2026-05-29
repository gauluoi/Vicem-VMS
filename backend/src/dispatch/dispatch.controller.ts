import { Controller, Get, Patch, Param, Body, Query } from '@nestjs/common';
import { DispatchService } from './dispatch.service';

@Controller('dispatch')
export class DispatchController {
  constructor(private readonly dispatchService: DispatchService) {}

  @Get('bookings')
  getBookings() {
    return this.dispatchService.getBookings();
  }

  @Get('resources')
  getResources(@Query('bookingId') bookingId?: string) {
    return this.dispatchService.getResources(bookingId ? +bookingId : undefined);
  }

  @Patch('assign/:id')
  assign(
    @Param('id') id: string,
    @Body('vehicleId') vehicleId: number,
    @Body('driverId') driverId: number
  ) {
    return this.dispatchService.assign(+id, vehicleId, driverId);
  }

  @Patch('cancel/:id')
  cancel(
    @Param('id') id: string,
    @Body('cancelReason') cancelReason: string
  ) {
    return this.dispatchService.cancel(+id, cancelReason);
  }

  @Patch('remove-assignment/:assignmentId')
  removeAssignment(@Param('assignmentId') assignmentId: string) {
    return this.dispatchService.removeAssignment(+assignmentId);
  }
}
